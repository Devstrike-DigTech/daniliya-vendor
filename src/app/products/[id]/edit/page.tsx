import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { products, productById } from "@/lib/dashboard";
import ProductForm from "../../ProductForm";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = productById(id);
  if (!product) notFound();
  return <ProductForm product={product} />;
}
