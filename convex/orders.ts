import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";

// Generate order number
function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

// Get order by ID
export const getOrder = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.orderId);
  },
});

// Get order by order number
export const getOrderByNumber = query({
  args: { orderNumber: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("orders")
      .withIndex("by_order_number", (q) => q.eq("orderNumber", args.orderNumber))
      .first();
  },
});

// Get orders for a user
export const getUserOrders = query({
  args: { userId: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(args.limit ?? 50);

    return orders;
  },
});

// Create order from cart
export const createOrder = mutation({
  args: {
    sessionId: v.string(),
    userId: v.string(),
    email: v.string(),
    shippingAddress: v.object({
      name: v.string(),
      line1: v.string(),
      line2: v.optional(v.string()),
      city: v.string(),
      state: v.string(),
      postalCode: v.string(),
      country: v.string(),
    }),
  },
  handler: async (ctx, args) => {
    const cart = await ctx.db
      .query("carts")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .first();

    if (!cart || cart.items.length === 0) {
      throw new Error("Cart is empty");
    }

    // Enrich items with product names
    const items = await Promise.all(
      cart.items.map(async (item) => {
        const product = await ctx.db.get(item.productId);
        return {
          productId: item.productId,
          name: product?.name ?? "Unknown Product",
          quantity: item.quantity,
          price: item.price,
        };
      })
    );

    // Calculate totals
    const subtotal = cart.subtotal;
    const tax = Math.round(subtotal * 0.08 * 100) / 100; // 8% tax
    const shipping = subtotal >= 75 ? 0 : 9.99; // Free shipping over $75
    const total = subtotal + tax + shipping;

    const orderId = await ctx.db.insert("orders", {
      orderNumber: generateOrderNumber(),
      userId: args.userId,
      email: args.email,
      items,
      subtotal,
      tax,
      shipping,
      total,
      status: "pending",
      shippingAddress: args.shippingAddress,
    });

    // Clear cart after order
    await ctx.db.delete(cart._id);

    return orderId;
  },
});

// Update order with Stripe session
export const updateOrderStripe = mutation({
  args: {
    orderId: v.id("orders"),
    stripeSessionId: v.optional(v.string()),
    stripePaymentIntentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { orderId, ...updates } = args;
    await ctx.db.patch(orderId, updates);
  },
});

// Update order status
export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled"),
      v.literal("refunded")
    ),
    trackingNumber: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { orderId, ...updates } = args;
    await ctx.db.patch(orderId, updates);
  },
});

// Internal: Mark order as paid (called from Stripe webhook)
export const markOrderPaid = internalMutation({
  args: {
    stripeSessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const order = await ctx.db
      .query("orders")
      .filter((q) => q.eq(q.field("stripeSessionId"), args.stripeSessionId))
      .first();

    if (order) {
      await ctx.db.patch(order._id, { status: "processing" });
    }
  },
});
