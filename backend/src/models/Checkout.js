const mongoose = require('mongoose');

/**
 * A priced, validated order waiting for its online payment.
 *
 * Created when the customer clicks Pay (POST /orders/razorpay-order), before any
 * money moves. Everything that can reject an order — address ownership, product
 * availability, prescription rules, pricing — runs at that point.
 *
 * Once Razorpay confirms the payment (from the browser via POST /orders, or from
 * the Razorpay webhook if the browser never comes back), the real Order is
 * created from `orderData`. That step cannot fail validation, so a captured
 * payment always ends up as an order.
 */
const checkoutSchema = new mongoose.Schema(
  {
    razorpayOrderId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Amount Razorpay was asked to collect, in paise.
    amount: { type: Number, required: true },
    // Plain snapshot of the Order fields, priced on the server.
    orderData: { type: mongoose.Schema.Types.Mixed, required: true },
    // Set once the Order has been created.
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Checkout', checkoutSchema);
