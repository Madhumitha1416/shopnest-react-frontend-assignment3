import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import useProducts from '../hooks/useProducts';
import CategoryFilter from '../components/CategoryFilter';
import ProductGrid from '../components/ProductGrid';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import { formatPrice } from '../utils/format';

export default function Products() {
  const { products, loading, error, retry } = useProducts();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(null); // null = no limit
  const [sort, setSort] = useState('default');

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);
  const priceCeiling = useMemo(() => Math.ceil(Math.max(0, ...products.map((p) => p.price))), [products]);
  const activeMax = maxPrice ?? priceCeiling;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        p.price <= activeMax &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
    );
    if (sort === 'low') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, category, query, activeMax, sort]);

  const resetFilters = () => {
    setCategory('All');
    setQuery('');
    setMaxPrice(null);
    setSort('default');
  };

  return (
    <div className="container page">
      <div className="page-head">
        <h1>Products</h1>
        {!loading && !error && <p className="muted">{visible.length} of {products.length} products</p>}
      </div>

      {loading && <Loader label="Loading products… the server may need a moment to wake up." />}
      {error && <ErrorState title="Products didn’t load" message={error} onRetry={retry} />}

      {!loading && !error && (
        <>
          <div className="toolbar">
            <label className="search">
              <Search size={18} aria-hidden="true" />
              <input type="search" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <label className="field-inline">
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="default">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="name">Name</option>
              </select>
            </label>
            {priceCeiling > 0 && (
              <label className="field-inline range">
                Up to {formatPrice(activeMax)}
                <input
                  type="range"
                  min="0"
                  max={priceCeiling}
                  step={Math.max(1, Math.round(priceCeiling / 100))}
                  value={activeMax}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                />
              </label>
            )}
          </div>
          <CategoryFilter categories={categories} selected={category} onSelect={setCategory} />
          <ProductGrid products={visible} emptyMessage="Try a different category, search term or price limit." />
          {visible.length === 0 && products.length > 0 && (
            <p className="center-row">
              <button type="button" className="btn btn-outline" onClick={resetFilters}>Clear filters</button>
            </p>
          )}
        </>
      )}
    </div>
  );
}
