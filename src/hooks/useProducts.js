import { fetchProducts } from '../services/api';
import useAsync from './useAsync';

export default function useProducts() {
  const { data, loading, error, retry } = useAsync(fetchProducts, []);
  return { products: data || [], loading, error, retry };
}
