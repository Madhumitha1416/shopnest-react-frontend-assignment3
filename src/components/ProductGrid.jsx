import ProductCard from './ProductCard';

export default function ProductGrid({ products, emptyMessage = 'No products match your filters.' }) {
  if (!products.length) {
    return (
      <div className="state-box">
        <h2>Nothing here yet</h2>
        <p>{emptyMessage}</p>
      </div>
    );
  }
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
