import { Link } from 'react-router-dom';
import { Check, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import SafeImage from './SafeImage';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const soldOut = product.stock !== null && product.stock < 1;

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card-media" aria-label={`View ${product.name}`}>
        <SafeImage src={product.image} alt={product.name} />
        {soldOut && <span className="tag tag-out">Sold out</span>}
      </Link>
      <div className="product-card-body">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-card-foot">
          <strong className="price">{formatPrice(product.price)}</strong>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleAdd} disabled={soldOut}>
            {added ? <Check size={16} aria-hidden="true" /> : <ShoppingCart size={16} aria-hidden="true" />}
            {added ? 'Added' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  );
}
