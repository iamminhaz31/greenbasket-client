# GreenBasket - Smart Grocery Marketplace & Delivery System (Client)

GreenBasket is an online grocery ordering and delivery platform. Customers browse products from local grocery stores, add them to a cart, pay by Cash on Delivery or online (SSLCommerz) and track their orders. Store Managers run their own store (products, stock and orders). The Admin manages managers and payments.

This repository is the **Next.js website**. The API is in the server repository.

## Purpose

Shopping for groceries by hand takes time for customers and is hard to organize for store owners. GreenBasket gives both sides one place: customers find, compare and order groceries for home delivery, and stores manage their products, stock and orders.

## Live links

- Website: https://greenbasket-client-teal.vercel.app
- Server (API): https://greenbasket-server-seven.vercel.app
- Client repository: https://github.com/iamminhaz31/greenbasket-client
- Server repository: https://github.com/iamminhaz31/greenbasket-server

## Key features

**Everyone**
- Responsive design, animated home page with a 3-slide hero, featured products, special offers, stores and categories
- Shop page with search, category filter, price range, stock and sale filters, sorting and pagination (filters stay in the URL)
- Browse by store, product details page (login required, returns to the product after login)
- AI Grocery Assistant (Google Gemini): shopping lists, meal ideas, alternatives for unavailable items, units and quantities, one click "add all to cart"
- Custom loading screen, skeleton loaders, empty states, 404 and error pages

**Authentication**
- Email and password register and login with role selection (Normal User or Store Manager), password rules, toast messages
- Google login, forgot password and reset password by email
- Role based access control for Admin, Store Manager and Customer, deactivated accounts cannot log in

**Customer**
- Cart with quantity controls, two step checkout with delivery address
- Cash on Delivery or online payment with SSLCommerz (success, fail and cancel pages)
- My Orders with status history, cancel, transaction ID, dashboard statistics and charts, profile

**Store Manager**
- Add products with image upload, edit and delete products, low stock and out of stock tracking
- Manage orders: confirm, ready for delivery, out for delivery, delivered, cancel
- Store settings, profile, sales statistics and charts (own store only)

**Admin**
- Overview statistics and charts built with MongoDB aggregation
- Activate or deactivate store managers, payment transactions with filters, profile

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Better Auth (MongoDB adapter, JWT, Google), MongoDB, Vercel.

## npm packages used

Main packages: `next`, `react`, `react-dom`, `better-auth`, `mongodb`, `framer-motion`, `react-hot-toast`, `lucide-react`, `nodemailer`.

Development packages: `typescript`, `tailwindcss` (with its Next.js integration), `eslint`, `eslint-config-next` and the `@types/*` packages. Exact versions are in `package.json`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in your own values. Never commit real keys.

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Address of the GreenBasket server |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth (long random text) |
| `BETTER_AUTH_URL` | Address of this website |
| `MONGODB_URI`, `DB_NAME` | MongoDB connection used by Better Auth |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google login (optional) |
| `EMAIL_USER`, `EMAIL_APP_PASSWORD` | Gmail account for password reset emails |
| `IMGBB_API_KEY` | Product image upload |

## Run locally

1. Install packages: `npm install`
2. Create `.env.local` from `.env.example`
3. Start the server repository first, then run `npm run dev`
4. Open http://localhost:3000

Build for production with `npm run build` and `npm run start`.

## Folder overview

- `src/app`: pages (public site, auth pages, dashboard, payment result pages, API routes for auth and image upload)
- `src/components`: reusable UI (layout, home, products, shop, cart, orders, dashboard, admin, assistant)
- `src/context`, `src/hooks`, `src/lib`, `src/types`: cart, data hooks, API client, helpers and types

## Author

Minhajul Islam Tanjil ([@iamminhaz31](https://github.com/iamminhaz31))