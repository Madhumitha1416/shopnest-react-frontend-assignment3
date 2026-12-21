import { Link } from 'react-router-dom';
import useAsync from '../hooks/useAsync';
import { fetchMyOrders } from '../services/api';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import { formatPrice } from '../utils/format';

export default function Orders() {
  const { data: orders, loading, error, retry } = useAsync(fetchMyOrders, []);

  return (
    <div className="container page">
      <div className="page-head"><h1>My orders</h1></div>
      {loading && <Loader label="Loading your orders…" />}
      {error && <ErrorState title="Orders didn’t load" message={error} onRetry={retry} />}
      {!loading && !error && orders?.length === 0 && (
        <div className="state-box">
          <h2>No orders yet</h2>
          <p>When you place an order it will appear here.</p>
          <Link to="/products" className="btn btn-primary">Browse products</Link>
        </div>
      )}
      {!loading && !error && orders?.length > 0 && (
        <ul className="orders">
          {orders.map((o) => (
            <li key={o.id} className="card order">
              <div className="order-head">
                <div>
                  <strong>Order {o.id ? `…${o.id.slice(-6)}` : ''}</strong>
                  {o.createdAt && <span className="muted"> · {new Date(o.createdAt).toLocaleDateString()}</span>}
                </div>
                <span className="tag">{o.status}</span>
              </div>
              {o.items.length > 0 && (
                <ul className="order-items">
                  {o.items.map((i, n) => (
                    <li key={n}>{i.quantity} × {i.name}</li>
                  ))}
                </ul>
              )}
              <p className="order-total">Total <strong>{formatPrice(o.total)}</strong></p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
