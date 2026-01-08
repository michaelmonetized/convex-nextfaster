import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

// Stripe webhook endpoint
http.route({
  path: "/stripe-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const stripeSignature = request.headers.get("stripe-signature");
    const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripeSignature || !stripeWebhookSecret) {
      return new Response("Missing signature or secret", { status: 400 });
    }

    const body = await request.text();

    // In production, you should verify the webhook signature
    // using Stripe's library. For now, we'll parse the event directly.
    // TODO: Add proper signature verification
    
    try {
      const event = JSON.parse(body);

      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object;
          await ctx.runMutation(internal.orders.markOrderPaid, {
            stripeSessionId: session.id,
          });
          break;
        }
        case "payment_intent.succeeded": {
          // Handle successful payment
          console.log("Payment succeeded:", event.data.object.id);
          break;
        }
        case "payment_intent.payment_failed": {
          // Handle failed payment
          console.log("Payment failed:", event.data.object.id);
          break;
        }
      }

      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Webhook error:", error);
      return new Response("Webhook error", { status: 400 });
    }
  }),
});

// Clerk webhook endpoint (for syncing users)
http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json();
    const eventType = body.type;

    try {
      switch (eventType) {
        case "user.created":
        case "user.updated": {
          const { id, email_addresses, first_name, last_name, image_url } =
            body.data;
          const primaryEmail = email_addresses?.find(
            (e: any) => e.id === body.data.primary_email_address_id
          );

          await ctx.runMutation(internal.users.upsertUser, {
            clerkId: id,
            email: primaryEmail?.email_address ?? "",
            name:
              [first_name, last_name].filter(Boolean).join(" ") || undefined,
            avatarUrl: image_url ?? undefined,
          });
          break;
        }
        case "user.deleted": {
          // Optionally handle user deletion
          console.log("User deleted:", body.data.id);
          break;
        }
      }

      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Clerk webhook error:", error);
      return new Response("Webhook error", { status: 400 });
    }
  }),
});

export default http;
