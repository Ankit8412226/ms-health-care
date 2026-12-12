import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, Linking, StyleSheet, Text, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { useApp } from "@/context/AppContext";
import { C } from "@/lib/config";

type Msg =
  | { type: "success"; razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }
  | { type: "dismiss" }
  | { type: "failed"; message?: string };

/**
 * Razorpay Standard Checkout inside a WebView. The server already priced the
 * order and opened the Razorpay order (checkout screen); after payment the
 * signature goes to POST /orders, where the server verifies it. If that call
 * is lost, the Razorpay webhook still creates the order.
 */
export default function Payment() {
  const router = useRouter();
  const { user, placeOrder } = useApp();
  const p = useLocalSearchParams<{
    rzpOrderId: string;
    amount: string;
    currency: string;
    keyId: string;
    addressId: string;
    prescriptionUrl?: string;
  }>();
  const [finishing, setFinishing] = useState(false);
  const handled = useRef(false);

  const html = useMemo(() => {
    const options = {
      key: p.keyId,
      amount: Number(p.amount),
      currency: p.currency || "INR",
      name: "Onco Life India",
      description: "Medicine order",
      order_id: p.rzpOrderId,
      prefill: { name: user?.name ?? "", email: user?.email ?? "", contact: user?.phone ?? "" },
      theme: { color: C.primary },
    };
    return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<script src="https://checkout.razorpay.com/v1/checkout.js"></script></head>
<body style="margin:0;background:#f6f8f7;font-family:-apple-system,Roboto,sans-serif">
<script>
  function send(m){ window.ReactNativeWebView.postMessage(JSON.stringify(m)); }
  var o = ${JSON.stringify(options)};
  o.handler = function(r){ send(Object.assign({type:'success'}, r)); };
  o.modal = { ondismiss: function(){ send({type:'dismiss'}); }, confirm_close: true };
  function start(){
    if (!window.Razorpay) { send({type:'failed', message:'Could not load the payment page. Check your internet connection.'}); return; }
    var rzp = new Razorpay(o);
    rzp.on('payment.failed', function(e){ send({type:'failed', message: (e && e.error && e.error.description) || 'Payment failed.'}); });
    rzp.open();
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
</script></body></html>`;
  }, [p.keyId, p.amount, p.currency, p.rzpOrderId, user]);

  const onMessage = async (e: WebViewMessageEvent) => {
    let msg: Msg;
    try {
      msg = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    if (handled.current) return;

    if (msg.type === "dismiss") {
      handled.current = true;
      router.back();
      return;
    }
    if (msg.type === "failed") {
      handled.current = true;
      Alert.alert("Payment not completed", `${msg.message ?? "Payment failed."} No money has been taken for this attempt. You can try again or choose Cash on Delivery.`, [
        { text: "OK", onPress: () => router.back() },
      ]);
      return;
    }

    handled.current = true;
    setFinishing(true);
    try {
      const order = await placeOrder(
        { addressId: p.addressId, payment: "online", prescriptionUrl: p.prescriptionUrl || undefined },
        { razorpayOrderId: msg.razorpay_order_id, razorpayPaymentId: msg.razorpay_payment_id, razorpaySignature: msg.razorpay_signature }
      );
      router.dismissTo({ pathname: "/order-success", params: { id: order.id } });
    } catch {
      Alert.alert(
        "Payment received",
        `We're confirming your order (payment ref ${msg.razorpay_payment_id}). It will appear in My Orders shortly. Please don't pay again; if it doesn't appear within 30 minutes, contact us with this reference.`,
        [{ text: "View my orders", onPress: () => router.dismissTo("/orders") }]
      );
    }
  };

  if (finishing) {
    return (
      <View style={st.center}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={st.text}>Confirming your order…</Text>
      </View>
    );
  }

  return (
    <WebView
      originWhitelist={["*"]}
      source={{ html, baseUrl: "https://checkout.razorpay.com" }}
      onMessage={onMessage}
      javaScriptEnabled
      domStorageEnabled
      startInLoadingState
      renderLoading={() => (
        <View style={st.center}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      )}
      // UPI apps and bank pages that use app links must open outside the WebView.
      onShouldStartLoadWithRequest={(req) => {
        if (/^(https?|about|data|blob):/i.test(req.url)) return true;
        Linking.openURL(req.url).catch(() => Alert.alert("App not found", "Please choose another payment method."));
        return false;
      }}
      style={{ flex: 1, backgroundColor: C.bg }}
    />
  );
}

const st = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center", gap: 12, backgroundColor: C.bg },
  text: { color: C.textMuted, fontSize: 14 },
});
