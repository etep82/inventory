import { ProductForm } from '@/components/products/ProductForm'

export default function NewProductPage() {
  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-6 text-xl font-bold text-text-primary md:text-2xl">
        Add Product
      </h1>
      <div className="mx-auto max-w-lg rounded-lg border border-border-default bg-surface p-6">
        <ProductForm mode="create" />
      </div>
    </div>
  )
}
