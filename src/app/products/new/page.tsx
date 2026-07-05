import type { Metadata } from "next";
import ProductForm from "../ProductForm";

export const metadata: Metadata = { title: "Add a product" };

export default function NewProductPage() {
  return <ProductForm />;
}
