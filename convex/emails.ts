import { action } from "./_generated/server";
import { v } from "convex/values";

// Send order confirmation email
export const sendOrderConfirmation = action({
  args: {
    to: v.string(),
    orderNumber: v.string(),
    total: v.number(),
    items: v.array(
      v.object({
        name: v.string(),
        quantity: v.number(),
        price: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error("RESEND_API_KEY not configured");
      return { success: false, error: "Email not configured" };
    }

    const itemsList = args.items
      .map((item) => `${item.name} x${item.quantity} - $${item.price.toFixed(2)}`)
      .join("\n");

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "orders@yourdomain.com",
          to: args.to,
          subject: `Order Confirmation - ${args.orderNumber}`,
          html: `
            <h1>Thank you for your order!</h1>
            <p>Your order <strong>${args.orderNumber}</strong> has been confirmed.</p>
            
            <h2>Order Details</h2>
            <pre>${itemsList}</pre>
            
            <p><strong>Total: $${args.total.toFixed(2)}</strong></p>
            
            <p>We'll send you another email when your order ships.</p>
            
            <p>Thank you for shopping with us!</p>
          `,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error("Resend error:", error);
        return { success: false, error };
      }

      return { success: true };
    } catch (error) {
      console.error("Email send error:", error);
      return { success: false, error: String(error) };
    }
  },
});

// Send shipping notification
export const sendShippingNotification = action({
  args: {
    to: v.string(),
    orderNumber: v.string(),
    trackingNumber: v.string(),
    carrier: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error("RESEND_API_KEY not configured");
      return { success: false, error: "Email not configured" };
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "orders@yourdomain.com",
          to: args.to,
          subject: `Your order has shipped! - ${args.orderNumber}`,
          html: `
            <h1>Your order is on the way!</h1>
            <p>Great news! Your order <strong>${args.orderNumber}</strong> has shipped.</p>
            
            <h2>Tracking Information</h2>
            <p>Carrier: ${args.carrier ?? "Standard Shipping"}</p>
            <p>Tracking Number: <strong>${args.trackingNumber}</strong></p>
            
            <p>Thank you for shopping with us!</p>
          `,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error("Resend error:", error);
        return { success: false, error };
      }

      return { success: true };
    } catch (error) {
      console.error("Email send error:", error);
      return { success: false, error: String(error) };
    }
  },
});
