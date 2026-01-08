import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

const CART_EXPIRY_HOURS = 24 * 7; // 7 days

// Get cart by session ID
export const getCart = query({
  args: { sessionId: v.string() },
  handler: async (ctx, args) => {
    const cart = await ctx.db
      .query("carts")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .first();

    if (!cart) return null;

    // Enrich cart items with product data
    const enrichedItems = await Promise.all(
      cart.items.map(async (item) => {
        const product = await ctx.db.get(item.productId);
        return {
          ...item,
          product,
        };
      })
    );

    return {
      ...cart,
      items: enrichedItems,
      itemCount: cart.items.reduce((acc, item) => acc + item.quantity, 0),
    };
  },
});

// Add item to cart
export const addToCart = mutation({
  args: {
    sessionId: v.string(),
    userId: v.optional(v.string()),
    productId: v.id("products"),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product || !product.isActive) {
      throw new Error("Product not available");
    }

    let cart = await ctx.db
      .query("carts")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .first();

    const expiresAt = Date.now() + CART_EXPIRY_HOURS * 60 * 60 * 1000;

    if (!cart) {
      // Create new cart
      const cartId = await ctx.db.insert("carts", {
        sessionId: args.sessionId,
        userId: args.userId,
        items: [
          {
            productId: args.productId,
            quantity: args.quantity,
            price: product.price,
          },
        ],
        subtotal: product.price * args.quantity,
        expiresAt,
      });
      return cartId;
    }

    // Update existing cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId === args.productId
    );

    let newItems;
    if (existingItemIndex >= 0) {
      // Update quantity
      newItems = cart.items.map((item, index) =>
        index === existingItemIndex
          ? { ...item, quantity: item.quantity + args.quantity }
          : item
      );
    } else {
      // Add new item
      newItems = [
        ...cart.items,
        {
          productId: args.productId,
          quantity: args.quantity,
          price: product.price,
        },
      ];
    }

    const subtotal = newItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );

    await ctx.db.patch(cart._id, {
      items: newItems,
      subtotal,
      expiresAt,
      userId: args.userId ?? cart.userId,
    });

    return cart._id;
  },
});

// Update cart item quantity
export const updateCartItem = mutation({
  args: {
    sessionId: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
  },
  handler: async (ctx, args) => {
    const cart = await ctx.db
      .query("carts")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .first();

    if (!cart) {
      throw new Error("Cart not found");
    }

    let newItems;
    if (args.quantity <= 0) {
      // Remove item
      newItems = cart.items.filter((item) => item.productId !== args.productId);
    } else {
      // Update quantity
      newItems = cart.items.map((item) =>
        item.productId === args.productId
          ? { ...item, quantity: args.quantity }
          : item
      );
    }

    const subtotal = newItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );

    await ctx.db.patch(cart._id, {
      items: newItems,
      subtotal,
    });

    return cart._id;
  },
});

// Remove item from cart
export const removeFromCart = mutation({
  args: {
    sessionId: v.string(),
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    const cart = await ctx.db
      .query("carts")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .first();

    if (!cart) {
      throw new Error("Cart not found");
    }

    const newItems = cart.items.filter(
      (item) => item.productId !== args.productId
    );
    const subtotal = newItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );

    await ctx.db.patch(cart._id, {
      items: newItems,
      subtotal,
    });

    return cart._id;
  },
});

// Clear cart
export const clearCart = mutation({
  args: { sessionId: v.string() },
  handler: async (ctx, args) => {
    const cart = await ctx.db
      .query("carts")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .first();

    if (cart) {
      await ctx.db.delete(cart._id);
    }
  },
});

// Merge guest cart with user cart (on login)
export const mergeCart = mutation({
  args: {
    guestSessionId: v.string(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const guestCart = await ctx.db
      .query("carts")
      .withIndex("by_session", (q) => q.eq("sessionId", args.guestSessionId))
      .first();

    if (!guestCart) return;

    const userCart = await ctx.db
      .query("carts")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (!userCart) {
      // Just assign guest cart to user
      await ctx.db.patch(guestCart._id, { userId: args.userId });
      return;
    }

    // Merge items
    const mergedItems = [...userCart.items];
    for (const guestItem of guestCart.items) {
      const existingIndex = mergedItems.findIndex(
        (item) => item.productId === guestItem.productId
      );
      if (existingIndex >= 0) {
        mergedItems[existingIndex].quantity += guestItem.quantity;
      } else {
        mergedItems.push(guestItem);
      }
    }

    const subtotal = mergedItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );

    await ctx.db.patch(userCart._id, {
      items: mergedItems,
      subtotal,
    });

    // Delete guest cart
    await ctx.db.delete(guestCart._id);
  },
});
