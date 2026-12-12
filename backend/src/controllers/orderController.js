const crypto = require('crypto');
const Order = require('../models/Order');
const Checkout = require('../models/Checkout');
const Address = require('../models/Address');
const Product = require('../models/Product');
const razorpay = require('../config/razorpay');
const env = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { assertImageReference } = require('../utils/imageUrl');
const { getPagination, paginatedResponse } = require('../utils/pagination');

/**
 * Coupons, defined server-side.
 *
 * `discountPercentage` used to be taken straight from the request body and fed
 * into the total, while the codes themselves lived only in the browser. A
 * customer could POST `{"discountPercentage": 100}` and check out for the price
 * of delivery. The client may now name a code; the server decides what, if
 * anything, it is worth.
 */
// Must match applyCoupon in src/context/AppContext.tsx. The storefront moved to
// 2% (and new codes) while this table still said 5%, so the total the customer
// saw differed from the total recorded on the order.
const COUPONS = {
  HEALTH2: 2, HEALTH5: 2,
  MSCARE2: 2, MSCARE20: 2, MSCARE5: 2,
  REFILL2: 2, REFILL25: 2, REFILL5: 2,
};

const DELIVERY = {
  codFee: 99,
  standardFee: 49,
  freeAboveSubtotal: 1100,
};

/** Resolve a coupon code to a discount percentage. Unknown codes are worth 0. */
const resolveCoupon = (code) => {
  if (!code) return { code: '', percentage: 0 };
  const clean = String(code).toUpperCase().trim();
  const percentage = COUPONS[clean];
  if (!percentage) return { code: '', percentage: 0 };
  return { code: clean, percentage };
};

/**
 * Confirm a Razorpay payment really happened, using the signature Razorpay
 * handed to the browser.
 *
 * This is an HMAC over "orderId|paymentId" keyed with our API secret, so only
 * Razorpay can produce a value that matches — a client cannot fabricate one.
 */
const razorpaySignatureIsValid = ({ orderId, paymentId, signature }) => {
  if (!orderId || !paymentId || !signature) return false;
  if (!env.razorpay.configured) return false;

  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');
  // Constant-time comparison so response timing cannot be used to forge a match.
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

/**
 * Validate and price an order from a checkout request, without saving it.
 * Throws ApiError for anything that should stop the order. Used by both
 * placeOrder (COD) and createRazorpayOrder (online, before payment).
 */
const buildOrder = async (user, { addressId, items, paymentMethod, prescriptionUrl, couponCode }) => {
  if (!Array.isArray(items) || items.length === 0) throw ApiError.badRequest('Your cart is empty');

  // 1. The address must exist and belong to the caller.
  const address = await Address.findById(addressId).lean();
  if (!address) throw ApiError.notFound('Delivery address not found');
  if (address.user.toString() !== user._id.toString()) {
    throw ApiError.forbidden('That delivery address belongs to another account');
  }

  // 2. Price the order from the database, never from the client.
  //
  // Products are fetched with a single $in query. The previous implementation
  // awaited a findById inside a for-loop, so a 20-line cart meant 20 sequential
  // round-trips to Atlas before the order could even be written.
  const quantities = new Map();
  for (const item of items) {
    const id = String(item.productId);
    const qty = parseInt(item.quantity, 10);
    if (!Number.isFinite(qty) || qty < 1) {
      throw ApiError.badRequest(`Invalid quantity for product ${id}`);
    }
    if (qty > 100) {
      throw ApiError.badRequest(`Quantity for product ${id} exceeds the per-item maximum of 100`);
    }
    // Collapse duplicate lines for the same product into a single entry.
    quantities.set(id, (quantities.get(id) || 0) + qty);
  }

  const products = await Product.find({ _id: { $in: [...quantities.keys()] } })
    .select('_id price regularPrice name')
    .lean();

  if (products.length !== quantities.size) {
    const found = new Set(products.map((p) => String(p._id)));
    const missing = [...quantities.keys()].filter((id) => !found.has(id));
    throw ApiError.badRequest(`These products are no longer available: ${missing.join(', ')}`);
  }

  let subtotal = 0;
  let productDiscount = 0;
  const orderItems = [];

  for (const product of products) {
    const quantity = quantities.get(String(product._id));
    subtotal += product.price * quantity;
    productDiscount += (product.regularPrice - product.price) * quantity;
    orderItems.push({
      product: product._id,
      quantity,
      name: product.name,
      price: product.price,
      regularPrice: product.regularPrice,
    });
  }

  // 3. Prescription is optional at checkout. Orders for prescription-only
  //    medicines without one show as "Rx Missing" in admin and must not be
  //    dispatched until the customer attaches one (PUT /orders/:id/prescription).
  const rxUrl = assertImageReference(prescriptionUrl, 'prescriptionUrl');

  // 4. Coupon resolved server-side.
  const coupon = resolveCoupon(couponCode);
  const couponDiscount = Math.round(subtotal * (coupon.percentage / 100));

  const isCod = String(paymentMethod).toUpperCase() === 'COD';
  const deliveryFee = isCod
    ? DELIVERY.codFee
    : (subtotal - couponDiscount) >= DELIVERY.freeAboveSubtotal ? 0 : DELIVERY.standardFee;

  const total = subtotal - couponDiscount + deliveryFee;

  return new Order({
    user: user._id,
    items: orderItems,
    subtotal,
    discount: productDiscount + couponDiscount,
    deliveryFee,
    total,
    address: {
      name: address.name,
      phone: address.phone,
      flat: address.flat,
      area: address.area,
      city: address.city,
      pincode: address.pincode,
    },
    paymentMethod: isCod ? 'COD' : 'Online',
    prescriptionUrl: rxUrl,
    couponCode: coupon.code,
    discountPercentage: coupon.percentage,
  });
};

/**
 * Turn a paid checkout into an Order. Idempotent: the browser callback and the
 * Razorpay webhook may both arrive, in any order, and only one Order results.
 * Returns null if there is no checkout for this Razorpay order.
 */
const finalizeCheckout = async (razorpayOrderId, razorpayPaymentId) => {
  const checkout = await Checkout.findOne({ razorpayOrderId });
  if (!checkout) return null;

  let order = await Order.findOne({ razorpayOrderId });
  if (!order) {
    const { _id, orderId, ...data } = checkout.orderData;
    order = new Order({
      ...data,
      razorpayOrderId,
      paymentStatus: 'Paid',
      paymentDetails: { transactionId: razorpayPaymentId, paidAt: new Date() },
    });
    try {
      await order.save();
    } catch (err) {
      // Lost the race to the other path; theirs is the order.
      if (err?.code !== 11000) throw err;
      order = await Order.findOne({ razorpayOrderId });
    }
  }

  if (!checkout.order) {
    checkout.order = order._id;
    await checkout.save();
  }
  return order;
};

/**
 * @desc    Place an order
 * @route   POST /api/orders
 * @access  Private
 *
 * COD: validated, priced and saved here.
 * Online: the order was already validated and priced when the Razorpay order
 * was opened; here we only check the payment signature and create the Order
 * from that checkout.
 */
const placeOrder = asyncHandler(async (req, res) => {
  const { paymentMethod, paymentDetails } = req.body;
  const isCod = String(paymentMethod).toUpperCase() === 'COD';

  if (!isCod && paymentDetails?.razorpayOrderId) {
    const checkout = await Checkout.findOne({ razorpayOrderId: paymentDetails.razorpayOrderId }).lean();
    if (checkout) {
      if (checkout.user.toString() !== req.user._id.toString()) {
        throw ApiError.forbidden('This payment belongs to another account');
      }
      const verified = razorpaySignatureIsValid({
        orderId: paymentDetails.razorpayOrderId,
        paymentId: paymentDetails.razorpayPaymentId,
        signature: paymentDetails.razorpaySignature,
      });
      if (!verified) {
        throw ApiError.badRequest(
          'Payment could not be verified. If money has left your account, your order will be confirmed automatically once Razorpay notifies us — or contact support with your payment reference.'
        );
      }
      const order = await finalizeCheckout(paymentDetails.razorpayOrderId, paymentDetails.razorpayPaymentId);
      return res.status(201).json({ success: true, message: 'Order placed successfully!', data: order });
    }
    // No checkout record: a storefront from before this change. Falls through to
    // the legacy flow below.
  }

  const order = await buildOrder(req.user, req.body);

  // 5. Payment status is derived, never accepted from the request.
  //
  // This used to read `req.body.paymentDetails.paymentStatus` and defaulted to
  // 'Paid' for anything that was not COD — so a caller could mark an order paid
  // without a rupee changing hands. An online order is Paid only when the
  // Razorpay signature verifies here, on the server.
  if (isCod) {
    order.paymentStatus = 'Pending';

    // Double-click guard: if the same customer placed the exact same COD order
    // in the last 2 minutes, return that order instead of creating another.
    // (On 10 Dec one slow checkout produced 9 identical orders.)
    const itemsKey = (items) =>
      items.map((i) => `${String(i.product)}x${i.quantity}`).sort().join('|');
    const recent = await Order.find({
      user: req.user._id,
      paymentMethod: order.paymentMethod,
      total: order.total,
      status: { $ne: 'Cancelled' },
      createdAt: { $gte: new Date(Date.now() - 2 * 60 * 1000) },
    }).sort({ createdAt: -1 });
    const duplicate = recent.find((o) => itemsKey(o.items) === itemsKey(order.items));
    if (duplicate) {
      return res.status(201).json({
        success: true,
        message: 'Order placed successfully!',
        data: duplicate,
      });
    }
  } else {
    const verified = razorpaySignatureIsValid({
      orderId: paymentDetails?.razorpayOrderId,
      paymentId: paymentDetails?.razorpayPaymentId,
      signature: paymentDetails?.razorpaySignature,
    });

    if (!verified) {
      throw ApiError.badRequest(
        'Payment could not be verified, so no order was created. If money has left your account, contact support with your payment reference.'
      );
    }
    if (await Order.exists({ 'paymentDetails.transactionId': paymentDetails.razorpayPaymentId })) {
      throw ApiError.badRequest('This payment has already been used for an order.');
    }

    order.paymentStatus = 'Paid';
    order.paymentDetails = {
      transactionId: paymentDetails.razorpayPaymentId,
      paidAt: new Date(),
    };
  }

  await order.save();

  return res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    data: order,
  });
});

/**
 * @desc    Order history for the signed-in user
 * @route   GET /api/orders/myorders
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req, { defaultLimit: 20 });
  const filter = { user: req.user._id };

  const [data, total] = await Promise.all([
    Order.find(filter)
      .populate('items.product', 'name price regularPrice images image brand salt')
      .sort({ createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return res.status(200).json(paginatedResponse({ data, total, page, limit }));
});

/**
 * @desc    All orders
 * @route   GET /api/orders
 * @access  Private/Admin
 */
const getAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req, { defaultLimit: 20 });

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

  const [data, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email phone')
      .populate('items.product', 'name price regularPrice brand image prescriptionRequired storage manufacturer')
      .sort({ createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return res.status(200).json(paginatedResponse({ data, total, page, limit }));
});

/** Look an order up by either its customer-facing OD- code or its ObjectId. */
const findOrderByRef = (ref) =>
  String(ref).startsWith('OD-') ? Order.findOne({ orderId: ref }) : Order.findById(ref);

const cleanReason = (value) =>
  typeof value === 'string' ? value.trim().slice(0, 500) : '';

// Customers may cancel only before the order is handed to the courier.
const CUSTOMER_CANCELLABLE = ['Placed', 'Processing'];

/**
 * @desc    Customer cancels their own order (reason required)
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
const cancelMyOrder = asyncHandler(async (req, res) => {
  const reason = cleanReason(req.body.reason);
  if (reason.length < 3) throw ApiError.badRequest('Please tell us why you are cancelling this order');

  const order = await findOrderByRef(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  if (order.user.toString() !== req.user._id.toString()) {
    throw ApiError.forbidden("You cannot cancel another account's order");
  }
  if (!CUSTOMER_CANCELLABLE.includes(order.status) || order.awbCode) {
    throw ApiError.badRequest('This order has already been shipped and cannot be cancelled here. Please contact support.');
  }

  order.status = 'Cancelled';
  order.cancellationReason = reason;
  order.cancelledBy = 'customer';
  order.cancelledAt = new Date();
  await order.save();

  return res.status(200).json({
    success: true,
    message: 'Order cancelled',
    data: order,
  });
});

/**
 * @desc    Update order / payment / prescription status
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, paymentStatus, prescriptionStatus, awbCode, courierName, trackingUrl } = req.body;

  const order = await findOrderByRef(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  // Cancelling needs a reason, so the team can see later why an order was lost.
  if (status === 'Cancelled' && order.status !== 'Cancelled') {
    const reason = cleanReason(req.body.cancellationReason);
    if (!reason) throw ApiError.badRequest('Please give a reason for cancelling this order');
    order.cancellationReason = reason;
    order.cancelledBy = 'admin';
    order.cancelledAt = new Date();
  }

  // Validate against the schema's own enums, so an admin typo cannot write a
  // status the storefront has no rendering for.
  const assertEnum = (field, value) => {
    const path = Order.schema.path(field);
    if (path?.enumValues?.length && !path.enumValues.includes(value)) {
      throw ApiError.badRequest(`${field} must be one of: ${path.enumValues.join(', ')}`);
    }
  };

  if (status !== undefined) { assertEnum('status', status); order.status = status; }
  if (paymentStatus !== undefined) { assertEnum('paymentStatus', paymentStatus); order.paymentStatus = paymentStatus; }
  if (prescriptionStatus !== undefined) { assertEnum('prescriptionStatus', prescriptionStatus); order.prescriptionStatus = prescriptionStatus; }

  if (awbCode !== undefined) order.awbCode = awbCode;
  if (courierName !== undefined) order.courierName = courierName;
  if (trackingUrl !== undefined) order.trackingUrl = trackingUrl;

  // Record a timestamp when an admin marks an unpaid order as paid.
  // The old code read order.paymentDetails.paidAt unguarded, which threw for
  // any COD order (paymentDetails is undefined until a payment is recorded)
  // and surfaced as a generic 500.
  if (paymentStatus === 'Paid' && !order.paymentDetails?.paidAt) {
    order.paymentDetails = {
      transactionId: order.paymentDetails?.transactionId || `MANUAL-${order.orderId || order._id}`,
      paidAt: new Date(),
    };
  }

  await order.save();

  return res.status(200).json({
    success: true,
    message: 'Order updated successfully',
    data: order,
  });
});

/**
 * @desc    Open a Razorpay order for the checkout widget
 * @route   POST /api/orders/razorpay-order
 * @access  Private
 */
const createRazorpayOrder = asyncHandler(async (req, res) => {
  if (!env.razorpay.configured) {
    throw ApiError.serviceUnavailable(
      'Online payment is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.'
    );
  }

  // Legacy storefront: sends only { amount }. Kept so old browser tabs keep
  // working during a deploy; remove once the new storefront is live.
  if (!Array.isArray(req.body.items)) {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw ApiError.badRequest('Invalid transaction amount');
    }
    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(amount * 100), // paise
      currency: 'INR',
      receipt: `rcpt_${req.user._id}_${Date.now()}`.slice(0, 40),
    });
    return res.status(200).json({ success: true, data: rzpOrder });
  }

  // Validate and price BEFORE the customer pays. Anything that would reject the
  // order (missing prescription, unavailable product, bad address) fails here,
  // while no money has moved. Previously these checks ran only after payment,
  // so a rejected order meant a captured payment with no order.
  const order = await buildOrder(req.user, { ...req.body, paymentMethod: 'Online' });
  const amount = Math.round(order.total * 100); // paise — charged amount is set by the server

  const rzpOrder = await razorpay.orders.create({
    amount,
    currency: 'INR',
    receipt: `rcpt_${req.user._id}_${Date.now()}`.slice(0, 40),
    notes: { userId: String(req.user._id), address: String(req.body.addressId) },
  });

  await Checkout.create({
    razorpayOrderId: rzpOrder.id,
    user: req.user._id,
    amount,
    orderData: order.toObject({ depopulate: true }),
  });

  return res.status(200).json({
    success: true,
    data: { ...rzpOrder, keyId: env.razorpay.keyId, total: order.total },
  });
});

/**
 * @desc    Razorpay webhook — creates the order even if the customer's browser
 *          never returns after paying (tab closed, UPI app switch, network drop).
 * @route   POST /api/orders/razorpay-webhook
 * @access  Public, authenticated by Razorpay's webhook signature
 *
 * Configure in Razorpay Dashboard → Settings → Webhooks with events
 * `payment.captured` and `order.paid`, and set RAZORPAY_WEBHOOK_SECRET.
 */
const razorpayWebhook = asyncHandler(async (req, res) => {
  const secret = env.razorpay.webhookSecret;
  if (!secret) throw ApiError.serviceUnavailable('RAZORPAY_WEBHOOK_SECRET is not set');

  const signature = String(req.get('x-razorpay-signature') || '');
  const expected = crypto.createHmac('sha256', secret).update(req.rawBody || '').digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw ApiError.badRequest('Invalid webhook signature');
  }

  const { event, payload } = req.body || {};
  const payment = payload?.payment?.entity;
  const razorpayOrderId = payload?.order?.entity?.id || payment?.order_id;

  let order = null;
  if ((event === 'payment.captured' || event === 'order.paid') && razorpayOrderId && payment?.id) {
    order = await finalizeCheckout(razorpayOrderId, payment.id);
    if (!order) console.warn(`[razorpay-webhook] ${event} for ${razorpayOrderId} has no checkout record`);
  }

  // Always 200 for a correctly signed event, so Razorpay doesn't retry ones we ignore.
  return res.status(200).json({ success: true, handled: Boolean(order) });
});

/**
 * @desc    Verify a Razorpay signature
 * @route   POST /api/orders/razorpay-verify
 * @access  Private
 *
 * Retained so checkout can show a failure before attempting the order, but it
 * is no longer what authorises payment: placeOrder re-verifies the signature
 * itself, so a caller who skips this step gains nothing.
 */
const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw ApiError.badRequest('Missing required Razorpay parameters');
  }

  const valid = razorpaySignatureIsValid({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!valid) throw ApiError.badRequest('Invalid payment signature. Verification failed.');

  return res.status(200).json({ success: true, message: 'Payment signature verified' });
});

/**
 * @desc    Attach a prescription to an existing order
 * @route   PUT /api/orders/:id/prescription
 * @access  Private
 */
const updateOrderPrescription = asyncHandler(async (req, res) => {
  const url = assertImageReference(req.body.prescriptionUrl, 'prescriptionUrl');
  if (!url) throw ApiError.badRequest('A prescription URL is required');

  const order = await findOrderByRef(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  if (order.user.toString() !== req.user._id.toString()) {
    throw ApiError.forbidden("You cannot modify another account's order");
  }

  order.prescriptionUrl = url;
  order.prescriptionStatus = 'Pending Review';
  await order.save();

  return res.status(200).json({
    success: true,
    message: 'Prescription linked to order successfully',
    data: order,
  });
});

module.exports = {
  placeOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  createRazorpayOrder,
  verifyRazorpayPayment,
  razorpayWebhook,
  updateOrderPrescription,
  cancelMyOrder,
};
