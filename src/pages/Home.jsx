import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import useProducts from '../hooks/useProducts';
import ProductGrid from '../components/ProductGrid';
import SafeImage from '../components/SafeImage';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import { formatPrice } from '../utils/format';

const perks = [
  { icon: Truck, title: 'Delivered to your door', text: 'Enter your address at checkout and we handle the rest.' },
  { icon: ShieldCheck, title: 'Secure sign-in', text: 'Your account is protected with token-based login.' },
  { icon: RotateCcw, title: 'Edit before you pay', text: 'Change quantities or remove items until you place the order.' },
];

export default function Home() {
  const { products, loading, error, retry } = useProducts();
  const featured = products.slice(0, 4);
  const shelf = products.filter((p) => p.image).slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <h1>Everyday finds, picked with care.</h1>
            <p>
              Browse the full ShopNest catalogue, build your cart in a few taps and check out with your own account.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                Shop all products <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn btn-outline btn-lg">Ask us a question</Link>
            </div>
          </div>

          <div className="hero-shelf" aria-hidden={shelf.length === 0}>
            {loading && [0, 1, 2].map((n) => <div key={n} className={`shelf-card shelf-${n} skeleton`} />)}
            {!loading &&
              shelf.map((p, n) => (
                <Link key={p.id} to={`/products/${p.id}`} className={`shelf-card shelf-${n}`}>
                  <SafeImage src={p.image} alt={p.name} />
                  <span className="shelf-price">{formatPrice(p.price)}</span>
                </Link>
              ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Fresh on the shelf</h2>
            <Link to="/products" className="text-link">See everything <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          {loading && <Loader label="Loading products…" />}
          {error && <ErrorState title="Products didn’t load" message={error} onRetry={retry} />}
          {!loading && !error && <ProductGrid products={featured} emptyMessage="The catalogue is empty right now. Check back soon." />}
        </div>
      </section>

      <section className="section section-tint">
        <div className="container perks">
          {perks.map(({ icon: Icon, title, text }) => (
            <div key={title} className="perk">
              <Icon size={26} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
