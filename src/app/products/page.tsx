import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import type { VendorProduct } from "@/lib/vendor";
import ProductsView from "./ProductsView";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const products = await apiFetchSafe<VendorProduct[]>("/vendor/products");
  return <ProductsView products={products ?? []} />;
}
