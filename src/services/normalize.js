// The backend response shape can vary (plain array, { products }, { data }, { success, data } ...).
// These helpers adapt whatever comes back into the shape the UI expects.

const LIST_KEYS = ['products', 'orders', 'items', 'results', 'data'];

export function toList(data, keys = LIST_KEYS) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const key of keys) {
    const value = data[key];
    if (Array.isArray(value)) return value;
    if (value && typeof value === 'object') {
      const nested = toList(value, keys);
      if (nested.length) return nested;
    }
  }
  return [];
}

function pickImage(p) {
  const candidate =
    p.image ?? p.imageUrl ?? p.imageURL ?? p.thumbnail ?? p.photo ?? (Array.isArray(p.images) ? p.images[0] : undefined);
  if (candidate && typeof candidate === 'object') return candidate.url ?? candidate.secure_url ?? '';
  return candidate || '';
}

export function normalizeProduct(p) {
  if (!p || typeof p !== 'object') return null;
  const stockRaw = p.stock ?? p.countInStock ?? p.quantity ?? p.inventory;
  const stock = stockRaw === undefined || stockRaw === null || stockRaw === '' ? null : Number(stockRaw);
  const category = p.category && typeof p.category === 'object' ? p.category.name : p.category;
  return {
    id: String(p._id ?? p.id ?? ''),
    name: p.name ?? p.title ?? 'Untitled product',
    description: p.description ?? '',
    price: Number(p.price) || 0,
    category: category || 'General',
    image: pickImage(p),
    stock: Number.isNaN(stock) ? null : stock,
  };
}

export function normalizeProductList(data) {
  return toList(data, ['products', 'items', 'results', 'data'])
    .map(normalizeProduct)
    .filter((p) => p && p.id);
}

export function normalizeSingleProduct(data) {
  const raw = data?.product ?? data?.data?.product ?? data?.data ?? data;
  const product = normalizeProduct(raw);
  return product && product.id ? product : null;
}

export function normalizeAuth(data) {
  const root = data?.data && typeof data.data === 'object' ? data.data : data || {};
  const token = root.token ?? root.accessToken ?? root.jwt ?? data?.token ?? null;
  let user = root.user ?? data?.user ?? null;
  if (!user && (root.email || root.name)) {
    user = { id: root._id ?? root.id, name: root.name, email: root.email, role: root.role };
  }
  if (user) user = { id: user._id ?? user.id, name: user.name, email: user.email, role: user.role };
  return { token, user };
}

export function normalizeOrder(o) {
  if (!o || typeof o !== 'object') return null;
  const items = o.items ?? o.orderItems ?? o.products ?? [];
  return {
    id: String(o._id ?? o.id ?? ''),
    createdAt: o.createdAt ?? o.date ?? null,
    status: o.status ?? (o.isDelivered ? 'Delivered' : 'Placed'),
    total: Number(o.totalPrice ?? o.total ?? o.totalAmount ?? o.amount ?? 0),
    items: Array.isArray(items)
      ? items.map((i) => ({
          name: i.name ?? i.product?.name ?? i.title ?? 'Item',
          quantity: Number(i.quantity ?? i.qty ?? 1),
          price: Number(i.price ?? i.product?.price ?? 0),
        }))
      : [],
  };
}

export function getErrorMessage(err) {
  if (err?.response) {
    const d = err.response.data;
    const msg = (typeof d === 'string' && d.length < 200 ? d : null) || d?.message || d?.error;
    if (msg) return typeof msg === 'string' ? msg : JSON.stringify(msg);
    return `The server responded with status ${err.response.status}.`;
  }
  if (err?.code === 'ECONNABORTED') {
    return 'The server took too long to respond. Free Render servers can need up to a minute to wake up — please retry.';
  }
  if (err?.request) {
    return 'Could not reach the server. Check your internet connection and try again.';
  }
  return err?.message || 'Something went wrong.';
}
