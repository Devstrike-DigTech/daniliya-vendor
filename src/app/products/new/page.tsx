import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import ProductForm from "../ProductForm";

export const metadata: Metadata = { title: "Add a product" };

export default async function NewProductPage() {
  const categories = await apiFetchSafe<string[]>("/products/categories");
  return <ProductForm categories={categories ?? []} />;
}
