import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartItem from '../components/CartItem';
import { buildOrderPayload, createOrder } from '../services/api';
import { getErrorMessage } from '../services/normalize';
import { TAX_RATE, formatPrice } from '../utils/format';

const emptyAddress = { fullName: '', phone: '', address: '', city: '', postalCode: '', country: 'India' };

function validateAddress(a) {
  const errors = {};
  if (a.fullName.trim().length < 2) errors.fullName = 'Enter the recipient’s full name.';
  if (!/^[0-9+\-\s]{7,15}$/.test(a.phone.trim())) errors.phone = 'Enter a valid phone number.';
  if (a.address.trim().length < 5) errors.address = 'Enter the street address.';
  if (!a.city.trim()) errors.city = 'Enter your city.';
  if (!/^[A-Za-z0-9\s-]{4,10}$/.test(a.postalCode.trim())) errors.postalCode = 'Enter a valid postal code.';
  if (!a.country.trim()) errors.country = 'Enter your country.';
  return errors;
}

export default function Cart() {
  const { items, itemCount, subtotal, tax, total, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const [checkingOut, setCheckingOut] = useState(false);
  const [address, setAddress] = useState({ ...emptyAddress, fullName: user?.name || '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [placed, setPlaced] = useState(null);

  const setField = (e) => setAddress((a) => ({ ...a, [e.target.name]: e.target.value }));

  const placeOrder = async (e) => {
    e.preventDefault();
    const found = validateAddress(address);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setOrderError('');
    try {
      const trimmed = Object.fromEntries(Object.entries(address).map(([k, v]) => [k, v.trim()]));
      const order = await createOrder(buildOrderPayload(items, trimmed, { subtotal, tax, total }));
      setPlaced({ id: order?.id || '' });
      clearCart();
      setCheckingOut(false);
    } catch (err) {
      // Keep the cart intact and be honest that the order was NOT placed.
      setOrderError(`Your order was not placed. ${getErrorMessage(err)}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <div className="container page narrow">
        <div className="state-box state-success" role="status">
          <CheckCircle2 size={36} aria-hidden="true" />
          <h1>Order placed</h1>
          <p>
            The server confirmed your order{placed.id ? <> (reference <strong>{placed.id}</strong>)</> : ''}. You can follow it under My orders.
          </p>
          <div className="hero-actions">
            <Link to="/orders" className="btn btn-primary">View my orders</Link>
            <Link to="/products" className="btn btn-outline">Keep shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container page narrow">
        <div className="state-box">
          <ShoppingBag size={36} aria-hidden="true" />
          <h1>Your cart is empty</h1>
          <p>Add something you like and it will show up here.</p>
          <Link to="/products" className="btn btn-primary">Browse products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-head">
        <h1>Your cart</h1>
        <p className="muted">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
      </div>

      <div className="cart-layout">
        <ul className="cart-list">
          {items.map((item) => <CartItem key={item.id} item={item} />)}
        </ul>

        <aside className="summary" aria-label="Order summary">
          <h2>Summary</h2>
          <dl>
            <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div><dt>Estimated tax ({Math.round(TAX_RATE * 100)}%)</dt><dd>{formatPrice(tax)}</dd></div>
            <div className="summary-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>

          {!checkingOut && (
            <>
              <button type="button" className="btn btn-primary btn-block" onClick={() => setCheckingOut(true)}>
                Proceed to checkout
              </button>
              <Link to="/products" className="btn btn-outline btn-block">Continue shopping</Link>
            </>
          )}

          {checkingOut && !isAuthenticated && (
            <div className="auth-gate">
              <p>Please sign in to place your order. Your cart will be waiting for you.</p>
              <Link to="/login" state={{ from: '/cart' }} className="btn btn-primary btn-block">Log in</Link>
              <Link to="/register" state={{ from: '/cart' }} className="btn btn-outline btn-block">Create an account</Link>
            </div>
          )}

          {checkingOut && isAuthenticated && (
            <form onSubmit={placeOrder} noValidate className="form">
              <h3>Shipping address</h3>
              {[
                ['fullName', 'Full name', 'name'],
                ['phone', 'Phone', 'tel'],
                ['address', 'Street address', 'street-address'],
                ['city', 'City', 'address-level2'],
                ['postalCode', 'Postal code', 'postal-code'],
                ['country', 'Country', 'country-name'],
              ].map(([name, label, auto]) => (
                <label key={name} className="field">
                  {label}
                  <input name={name} value={address[name]} onChange={setField} autoComplete={auto} aria-invalid={Boolean(errors[name])} />
                  {errors[name] && <span className="field-error">{errors[name]}</span>}
                </label>
              ))}
              {orderError && <p className="alert alert-error" role="alert">{orderError}</p>}
              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? 'Placing order…' : `Place order · ${formatPrice(total)}`}
              </button>
              <button type="button" className="btn btn-ghost btn-block" onClick={() => setCheckingOut(false)} disabled={submitting}>
                Cancel
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
