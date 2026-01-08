import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get all categories with their subcategories
export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db
      .query("categories")
      .withIndex("by_order")
      .collect();

    const categoriesWithSubs = await Promise.all(
      categories.map(async (category) => {
        const subcategories = await ctx.db
          .query("subcategories")
          .withIndex("by_category", (q) => q.eq("categoryId", category._id))
          .collect();
        return { ...category, subcategories };
      })
    );

    return categoriesWithSubs;
  },
});

// Get a single category by slug
export const getCategoryBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const category = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (!category) return null;

    const subcategories = await ctx.db
      .query("subcategories")
      .withIndex("by_category", (q) => q.eq("categoryId", category._id))
      .collect();

    return { ...category, subcategories };
  },
});

// Get products by category
export const getProductsByCategory = query({
  args: {
    categorySlug: v.string(),
    subcategorySlug: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const category = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", args.categorySlug))
      .first();

    if (!category) return [];

    let productsQuery = ctx.db
      .query("products")
      .withIndex("by_category", (q) => q.eq("categoryId", category._id));

    if (args.subcategorySlug) {
      const subcategory = await ctx.db
        .query("subcategories")
        .withIndex("by_slug", (q) => q.eq("slug", args.subcategorySlug))
        .first();

      if (subcategory) {
        productsQuery = ctx.db
          .query("products")
          .withIndex("by_subcategory", (q) =>
            q.eq("subcategoryId", subcategory._id)
          );
      }
    }

    const products = await productsQuery
      .filter((q) => q.eq(q.field("isActive"), true))
      .take(args.limit ?? 100);

    return products;
  },
});

// Get a single product by slug
export const getProductBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const product = await ctx.db
      .query("products")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (!product) return null;

    const category = await ctx.db.get(product.categoryId);
    const subcategory = product.subcategoryId
      ? await ctx.db.get(product.subcategoryId)
      : null;

    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_product", (q) => q.eq("productId", product._id))
      .take(10);

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
        : 0;

    return {
      ...product,
      category,
      subcategory,
      reviews,
      avgRating,
      reviewCount: reviews.length,
    };
  },
});

// Search products
export const searchProducts = query({
  args: { query: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    if (!args.query.trim()) return [];

    const results = await ctx.db
      .query("products")
      .withSearchIndex("search_products", (q) =>
        q.search("name", args.query).eq("isActive", true)
      )
      .take(args.limit ?? 20);

    return results;
  },
});

// Get featured products (for homepage)
export const getFeaturedProducts = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const products = await ctx.db
      .query("products")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .take(args.limit ?? 12);

    return products;
  },
});

// Admin: Create product
export const createProduct = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    description: v.string(),
    price: v.number(),
    compareAtPrice: v.optional(v.number()),
    imageUrl: v.optional(v.string()),
    images: v.optional(v.array(v.string())),
    categoryId: v.id("categories"),
    subcategoryId: v.optional(v.id("subcategories")),
    inventory: v.number(),
  },
  handler: async (ctx, args) => {
    const productId = await ctx.db.insert("products", {
      ...args,
      isActive: true,
    });
    return productId;
  },
});

// Admin: Update product
export const updateProduct = mutation({
  args: {
    id: v.id("products"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    compareAtPrice: v.optional(v.number()),
    imageUrl: v.optional(v.string()),
    images: v.optional(v.array(v.string())),
    inventory: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
    return id;
  },
});
