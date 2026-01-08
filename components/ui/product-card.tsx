"use client";

import { Link } from "@/components/ui/link";
import NextImage from "next/image";
import { getImageProps } from "next/image";
import { useEffect } from "react";
import { Id } from "@/convex/_generated/dataModel";

type Product = {
  _id: Id<"products">;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  imageUrl?: string | null;
};

export function getProductLinkImageProps(
  imageUrl: string,
  productName: string
) {
  return getImageProps({
    width: 48,
    height: 48,
    quality: 65,
    src: imageUrl,
    alt: `A small picture of ${productName}`,
  });
}

export function ProductCard({
  product,
  categorySlug,
  subcategorySlug,
  loading = "lazy",
}: {
  product: Product;
  categorySlug: string;
  subcategorySlug?: string;
  loading?: "eager" | "lazy";
}) {
  const imageUrl = product.imageUrl ?? "/placeholder.svg";
  const href = subcategorySlug
    ? `/products/${categorySlug}/${subcategorySlug}/${product.slug}`
    : `/products/${categorySlug}/${product.slug}`;

  // Prefetch the larger image for the product page
  const prefetchProps = getImageProps({
    height: 256,
    quality: 80,
    width: 256,
    src: imageUrl,
    alt: `A picture of ${product.name}`,
  });

  useEffect(() => {
    try {
      const iprops = prefetchProps.props;
      const img = new Image();
      img.fetchPriority = "low";
      img.decoding = "async";
      if (iprops.sizes) img.sizes = iprops.sizes;
      if (iprops.srcSet) img.srcset = iprops.srcSet;
      if (iprops.src) img.src = iprops.src;
    } catch (e) {
      console.error("Failed to preload image:", e);
    }
  }, [prefetchProps]);

  const isOnSale = product.compareAtPrice && product.compareAtPrice > product.price;

  return (
    <Link
      prefetch={true}
      className="group flex flex-col border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
      href={href}
    >
      <div className="aspect-square relative bg-gray-100">
        <NextImage
          loading={loading}
          decoding="sync"
          src={imageUrl}
          alt={`A picture of ${product.name}`}
          fill
          className="object-cover group-hover:scale-105 transition-transform"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        {isOnSale && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            SALE
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2">
        <h3 className="font-medium text-gray-900 group-hover:underline line-clamp-2">
          {product.name}
        </h3>
        <p className="text-sm text-gray-600 line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center gap-2 mt-auto">
          <span className="font-bold text-lg">
            ${product.price.toFixed(2)}
          </span>
          {isOnSale && (
            <span className="text-sm text-gray-500 line-through">
              ${product.compareAtPrice!.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col border rounded-lg overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200" />
      <div className="p-4 flex flex-col gap-2">
        <div className="h-5 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
        <div className="h-6 bg-gray-200 rounded w-1/4 mt-2" />
      </div>
    </div>
  );
}
