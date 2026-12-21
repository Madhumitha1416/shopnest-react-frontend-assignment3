import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingCart } from 'lucide-react';
import useAsync from '../hooks/useAsync';
import { fetchProduct } from '../services/api';
import { useCart } from '../context/CartContext';
import SafeImage from '../components/SafeImage';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import { formatPrice } from '../utils/format';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const { data: product, loading, error, retry } = useAsync(() => fetchProduct(id), [id]);

  if (loading) return <div className="container page"><Loader label="Loading product…" /></div>;
  if (error || !product) {
    return (
      <div className="container page">
        <ErrorState title="Product didn’t load" message={error || 'Product not found.'} onRetry={retry} />
        <p className="center-row"><Link to="/products" className="btn btn-outline">Back to products</Link></p>
      </div>
    );
  }

  const soldOut = product.stock !== null && product.stock < 1;
  const lowStock = product.stock !== null && product.stock > 0 && product.stock <= 5;

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
  };

  return (
    <div className="container page">
      <button type="button" className="text-link back" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} aria-hidden="true" /> Back
      </button>
      <div className="detail">
        <div className="detail-media"><SafeImage src={product.image} alt={product.name} /></div>
        <div className="detail-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className={`stock ${soldOut ? 'is-out' : 'is-in'}`}>
            {soldOut ? 'Out of stock' : product.stock === null ? 'In stock' : lowStock ? `Only ${product.stock} left` : `${product.stock} in stock`}
          </p>
          <p className="detail-desc">{product.description || 'No description has been added for this product yet.'}</p>
          <div className="detail-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={handleAdd} disabled={soldOut}>
              {added ? <Check size={18} aria-hidden="true" /> : <ShoppingCart size={18} aria-hidden="true" />}
              {added ? 'Added to cart' : 'Add to cart'}
            </button>
            {added && <Link to="/cart" className="btn btn-outline btn-lg">View cart</Link>}
          </div>
        </div>
      </div>
    </div>
  );
}
