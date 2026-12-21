import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true" />
            ShopNest
          </Link>
          <p className="footer-note">A React storefront built for Entri Module End Assignment 3.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/products">Products</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} ShopNest</div>
    </footer>
  );
}
