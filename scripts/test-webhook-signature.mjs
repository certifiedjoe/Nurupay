
import crypto from "node:crypto";

const secret = process.env.SNIPPE_WEBHOOK_SECRET;

if (!secret) {
  console.error("Webhook secret is missing from the environment.");
  process.exit(1);
}

const timestamp = Math.floor(Date.now() / 1000).toString();

const payload = JSON.stringify({
  type: "payment.completed",
  data: {
    reference: "TEST-PAYMENT-REFERENCE",
    session_reference: "TEST-SESSION-REFERENCE",
    metadata: {
      sessionId: "TEST-INTERNAL-SESSION-ID",
    },
    amount: {
      value: 1000,
      currency: "TZS",
    },
  },
});

const signature = crypto
  .createHmac("sha256", secret)
  .update(`${timestamp}.${payload}`)
  .digest("hex");

const response = await fetch(
  "http://localhost:3000/api/webhooks/snippe",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Webhook-Timestamp": timestamp,
      "X-Webhook-Signature": signature,
    },
    body: payload,
  }
);

console.log("HTTP status:", response.status);
console.log("Response:", await response.text());
