import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import SafeImage from './SafeImage';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/format';

export default function CartItem({ item }) {
  const { increaseQuantity, decreaseQuantity, removeFromCart } = useCart();
  const atMax = Number.isFinite(item.stock) && item.quantity >= item.stock;

  return (
    <li className="cart-item">
      <Link to={`/products/${item.id}`} className="cart-item-media">
        <SafeImage src={item.image} alt={item.name} />
      </Link>
      <div className="cart-item-info">
        <Link to={`/products/${item.id}`} className="cart-item-name">{item.name}</Link>
        <span className="muted">{formatPrice(item.price)} each</span>
        <div className="qty" role="group" aria-label={`Quantity for ${item.name}`}>
          <button type="button" onClick={() => decreaseQuantity(item.id)} disabled={item.quantity <= 1} aria-label="Decrease quantity">
            <Minus size={14} />
          </button>
          <span aria-live="polite">{item.quantity}</span>
          <button type="button" onClick={() => increaseQuantity(item.id)} disabled={atMax} aria-label="Increase quantity">
            <Plus size={14} />
          </button>
        </div>
      </div>
      <div className="cart-item-side">
        <strong>{formatPrice(item.price * item.quantity)}</strong>
        <button type="button" className="link-danger" onClick={() => removeFromCart(item.id)}>
          <Trash2 size={15} aria-hidden="true" /> Remove
        </button>
      </div>
    </li>
  );
}
