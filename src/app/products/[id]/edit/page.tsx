import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetchSafe } from "@/lib/api";
import type { VendorProduct } from "@/lib/vendor";
import ProductForm from "../../ProductForm";

export const metadata: Metadata = { title: "Edit product" };

// Deliberately no generateStaticParams: the catalogue is per-vendor and
// changes constantly, so this route stays dynamic and 404s on any id that
// isn't in the signed-in vendor's own list.
export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [products, categories] = await Promise.all([
    apiFetchSafe<VendorProduct[]>("/vendor/products"),
    apiFetchSafe<string[]>("/products/categories"),
  ]);
  const product = products?.find((p) => p.id === id);
  if (!product) notFound();
  return <ProductForm product={product} categories={categories ?? []} />;
}
