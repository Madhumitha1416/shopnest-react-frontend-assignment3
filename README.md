# ShopNest React Frontend — Module End Assignment 3

Entri MERN Stack · Week 13, Session 38 · 25 marks

A responsive e-commerce storefront built with React and Vite. It connects to the deployed ShopNest backend (Assignment 4) for products, authentication and orders.

**Backend:** https://shopnest-full-backend-assignment4.onrender.com

## Tech stack

React 18 · Vite 5 · JavaScript · React Router DOM 6 · Context API (`useContext`) · Axios · CSS3 · Lucide React

## Run locally

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://localhost:5173
```

Production build:

```bash
npm run build
npm run preview
```

## Environment

| Variable       | Purpose                                                      |
| -------------- | ------------------------------------------------------------ |
| `VITE_API_URL` | Base URL of the backend (no trailing slash needed)           |

No database credentials, JWT secrets or admin credentials exist anywhere in this project.

## Routes

| Path            | Page            | Notes                                   |
| --------------- | --------------- | --------------------------------------- |
| `/`             | Home            | Hero, featured products, highlights     |
| `/products`     | Products        | Category filter, search, price limit, sort |
| `/products/:id` | Product detail  | Uses `useParams`                        |
| `/cart`         | Cart + checkout | Quantities, totals, shipping form, order |
| `/contact`      | Contact         | Validated form                          |
| `/login`        | Login           |                                         |
| `/register`     | Register        |                                         |
| `/orders`       | My orders       | Requires login                          |

## API endpoints used

`GET /api/products` · `GET /api/products/:id` · `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/orders` · `GET /api/orders/my`

All requests go through one Axios instance in `src/services/api.js`. A request interceptor adds `Authorization: Bearer <token>`; a response interceptor signs the user out if the server returns 401.

## Project structure

```
src/
  components/   Navbar, ProductCard, ProductGrid, CartItem, CategoryFilter, Footer,
                Loader, ErrorState, SafeImage
  context/      CartContext.jsx, AuthContext.jsx
  hooks/        useAsync.js, useProducts.js
  pages/        Home, Products, ProductDetail, Cart, Contact, Login, Register, Orders
  services/     api.js, normalize.js
  utils/        format.js
  App.jsx  main.jsx  index.css
```

## How it works

- **Cart** — `CartContext` holds items, add/remove/increase/decrease, subtotal, 5% estimated tax and total. The cart is saved to `localStorage` and the item count shows in the navbar. Quantity is capped at stock when the backend reports stock.
- **Products** — fetched with Axios inside `useEffect`, with a loading spinner, a readable error message and a **Try again** button. Free Render servers sleep when idle, so the first request can take up to ~45 seconds.
- **Auth** — the JWT is stored in `localStorage` and attached by the Axios interceptor. This is fine for a course project; a production app should use an httpOnly cookie instead. There is no admin UI.
- **Checkout** — requires login. If you are signed out, the cart offers Log in / Create account and returns you to the cart afterwards. The order is only reported as placed when the backend returns success; on failure the cart is kept and the error is shown.
- **Response shapes** — `src/services/normalize.js` accepts several common shapes (`[...]`, `{ products }`, `{ data }`, `{ success, data }`, `_id`/`id`, `image`/`imageUrl`/`images[0]`, `stock`/`countInStock`) so the UI does not depend on one exact format.

## Limitations — please read

- **Not tested against the live backend.** The build environment could not reach the Render URL. The API layer was tested against a local mock server that imitates several response shapes, not against your real server. Run the app locally and confirm products load, then adjust `src/services/normalize.js` if your JSON differs.
- **Order payload.** `buildOrderPayload` in `src/services/api.js` sends `items`/`orderItems`, `shippingAddress`, `subtotal`, `tax`, `totalPrice`. If your Assignment 4 order model uses other field names, change them there.
- **Contact form.** The backend has no contact endpoint, so a valid message is saved in your browser only and no email is sent. The page says so.
- **Currency and tax.** Prices are shown in INR and tax is 5%. Change `src/utils/format.js` if needed.
- **CORS.** The backend must allow your frontend origin (`http://localhost:5173` while developing, and your Netlify URL once deployed).

## Deploy (Netlify)

Build command `npm run build`, publish directory `dist`, environment variable `VITE_API_URL`. Add a `_redirects` file containing `/* /index.html 200` inside `public/` so direct links such as `/products/123` work.
