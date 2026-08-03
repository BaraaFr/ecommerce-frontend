# Mini E-Commerce Frontend

A responsive e-commerce frontend built with Next.js, React, TypeScript, Tailwind CSS, and shadcn/ui.

The application connects to a separate Node.js backend API and supports the complete customer journey:

* User login
* Product browsing
* Product search and pagination
* Product variant selection
* Cart management
* Wishlist management
* Checkout
* Order confirmation
* Automatic authentication-session restoration

## Features

### Authentication

* Login form with validation
* Access token stored in frontend memory
* Refresh token stored by the backend in an `HttpOnly` cookie
* Automatic access-token renewal through Axios interceptors
* Session restoration after browser refresh
* Protected page redirects
* Secure logout and local state cleanup

### Products

* Displays all 15 seeded products
* Backend-powered pagination
* Debounced product search
* Product images
* Product title and price
* Multiple variants where available
* Product detail page
* Variant-specific price and stock
* Loading, empty, and error states

### Cart

* Add a selected product variant
* View cart items
* Display quantity and line subtotal
* Increase or decrease quantity
* Prevent quantity from exceeding stock
* Remove items
* Change selected variants
* Display cart total

### Wishlist

* Add products to the wishlist
* View wishlist items on a separate page
* Remove products from the wishlist
* Keep wishlist state synchronized with the backend

### Checkout

* Review cart contents
* Display quantities, subtotals, and total
* Place a mocked order
* Clear the cart after successful checkout
* Display an order-confirmation summary

## Technology Stack

| Technology           | Purpose                           |
| -------------------- | --------------------------------- |
| Next.js              | Frontend framework and routing    |
| React                | User-interface development        |
| TypeScript           | Static typing                     |
| Tailwind CSS         | Utility-based styling             |
| shadcn/ui            | Reusable interface components     |
| TanStack React Query | Server-state fetching and caching |
| Zustand              | In-memory authentication state    |
| Axios                | Backend API communication         |
| Lucide React         | Interface icons                   |

## Project Structure

```text
src/
├── app/
│   ├── login/
│   ├── products/
│   │   └── [id]/
│   ├── carts/
│   ├── wishlists/
│   ├── checkout/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── core/
│   │   ├── products/
│   │   ├── cart/
│   │   └── wishlist/
│   └── ui/
├── hooks/
│   ├── core/
│   ├── useProductQuery.ts
│   ├── useCartQuery.ts
│   └── useWishlistQuery.ts
├── lib/
│   ├── http.ts
│   └── utils.ts
├── services/
├── stores/
│   └── auth-store.ts
├── types/
└── proxy.ts

public/
docs/
├── FRONTEND.md
├── STATE_MANAGEMENT.md
└── AUTHENTICATION.md

AI_USAGE.md
.env.example
next.config.ts
package.json
```

The exact filenames may differ slightly depending on the final project structure.

## Application Architecture

The frontend separates responsibilities between pages, components, hooks, services, and state stores.

```text
Page or Component
        ↓
React Query Hook
        ↓
API Service
        ↓
Configured Axios Client
        ↓
Backend REST API
```

### Pages

Pages represent the main application screens and route-level behavior.

### Components

Components contain reusable visual and interactive elements such as:

* Product cards
* Cart rows
* Quantity controls
* Wishlist actions
* Loading skeletons
* Pagination controls

### React Query Hooks

React Query hooks manage backend data such as:

* Products
* Product details
* Cart items
* Wishlist items
* Checkout mutations

### API Services

Service functions contain HTTP requests made through the configured Axios client.

### Zustand Store

Zustand stores the current authentication state:

* Access token
* Authenticated user
* Authentication initialization status

The access token is kept in memory and is not persisted to `localStorage`.

## Prerequisites

Install the following before running the project:

* Node.js 20 or later
* npm
* Running backend API

## Installation

Clone the frontend repository:

```bash
git clone <frontend-repository-url>
cd <frontend-project-directory>
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
```

The value must point to the running backend API.

Do not commit `.env.local`.

The repository should include an `.env.example` file:

```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
```

## Running the Application

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Create a production build:

```bash
npm run build
```

Start the production build:

```bash
npm run start
```

Run linting:

```bash
npm run lint
```

## Backend Setup

The backend must be running before using the frontend.

Default local addresses:

```text
Frontend: http://localhost:3000
Backend:  http://localhost:4000
```

The backend must allow the frontend origin and credential cookies:

```ts
cors({
  origin: "http://localhost:3000",
  credentials: true,
});
```

Frontend Axios clients use:

```ts
withCredentials: true
```

This allows the browser to receive and send the backend’s refresh-token cookie.

## Demo Login

Use the account created by the backend seed script:

```text
Email: <seeded-user-email>
Password: <seeded-user-password>
```

Replace these placeholders with the actual seeded credentials before submission.

## Available Pages

### Login

```text
/login
```

Provides:

* Email validation
* Password validation
* Authentication error display
* Redirect after successful login

### Product Listing

```text
/products
```

Provides:

* Product grid
* Search input
* Backend pagination
* Loading skeletons
* Empty search state
* Error state
* Navigation to product details

### Product Detail

```text
/products/:id
```

Provides:

* Product title
* Product image
* Full description
* Variant selector
* Selected variant price
* Available stock
* Add-to-cart action
* Add-to-wishlist action

### Cart

```text
/carts
```

Provides:

* Cart items
* Selected variant information
* Quantity controls
* Item subtotals
* Cart total
* Remove action
* Checkout navigation

### Wishlist

```text
/wishlists
```

Provides:

* Saved products
* Remove action
* Product navigation
* Optional move-to-cart behavior

### Checkout

```text
/checkout
```

Provides:

* Final cart review
* Total calculation
* Place-order action
* Order confirmation

## Product Listing and Pagination

Product pagination is controlled by the backend.

Example request:

```http
GET /products?page=1&per_page=15&search_query=shirt
```

Example response:

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "perPage": 15,
    "total": 15,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

The frontend sends:

* `page`
* `per_page`
* `search_query`

The backend decides which products belong to the requested page.

Product search is debounced to avoid sending a request after every keystroke.

## Server-State Management

TanStack React Query is used for backend data.

Example responsibilities:

* Fetching products
* Caching product pages
* Fetching cart items
* Fetching wishlist items
* Performing mutations
* Invalidating stale queries
* Showing loading and request states

A query key includes the values that affect the request:

```ts
[
  "products",
  page,
  perPage,
  searchQuery,
]
```

When one of these values changes, React Query fetches the appropriate backend data.

After cart or wishlist mutations, affected queries are invalidated:

```ts
queryClient.invalidateQueries({
  queryKey: ["cart"],
});
```

This keeps the interface synchronized with the backend.

## Authentication Workflow

The frontend uses an access token and refresh-token flow.

### Login

```text
User submits credentials
        ↓
Frontend calls POST /users/login
        ↓
Backend sets HttpOnly refresh-token cookie
        ↓
Backend returns access token and user
        ↓
Frontend stores them in Zustand
        ↓
User is redirected to /products
```

### Protected API Request

The configured Axios client automatically attaches the access token:

```http
Authorization: Bearer <access-token>
```

Application services only need to call:

```ts
apiClient.get("/carts");
```

They do not manually construct the authentication header.

### Expired Access Token

When a protected request returns `401`:

```text
Axios calls /users/refresh
        ↓
Browser sends HttpOnly refresh cookie
        ↓
Backend returns a new access token
        ↓
Frontend updates Zustand
        ↓
Axios retries the original request
```

Only one refresh request is allowed at a time. Other failed requests wait for the same refresh operation.

### Browser Refresh

The access token is stored only in memory and disappears after a browser refresh.

The authentication bootstrap process calls the refresh endpoint to restore the user session.

### Logout

Logout performs the following cleanup:

```text
Call backend logout endpoint
        ↓
Backend revokes refresh token
        ↓
Backend clears authentication cookies
        ↓
Frontend clears Zustand
        ↓
Frontend clears React Query cache
        ↓
Redirect to /login
```

Detailed authentication documentation is available in:

```text
docs/AUTHENTICATION.md
```

## Route Protection

The Next.js proxy uses a non-sensitive session-hint cookie to improve navigation.

Example behavior:

```text
Protected page without session hint
→ Redirect to /login

Login page with session hint
→ Redirect to /products
```

The session hint is not proof of authentication.

All private data remains protected by the backend access-token middleware.

## API Client

All regular application requests use:

```ts
apiClient
```

Examples:

```ts
apiClient.get("/products");
apiClient.get("/carts");
apiClient.post("/carts/items", payload);
apiClient.put("/carts/items/:id", payload);
apiClient.delete("/carts/items/:id");
```

The configured Axios client handles:

* Base API URL
* Credential cookies
* Access-token headers
* Expired-token refresh
* Retrying failed requests
* Clearing the session when refresh fails

## Loading and Error States

The interface includes handling for:

* Initial loading
* Background refetching
* Empty product results
* Empty cart
* Empty wishlist
* Backend errors
* Authentication errors
* Invalid or expired sessions
* Insufficient stock
* Disabled quantity controls

Loading skeletons are used for product and cart content.

Error states provide retry actions where appropriate.

## Stock Handling

The frontend displays the stock of the selected variant.

Quantity controls are disabled when:

```text
quantity <= 1
```

for subtraction, or:

```text
quantity >= variant stock
```

for addition.

These frontend checks improve usability, but the backend performs the final stock validation.

## Product Images

Remote product images are enabled in `next.config.ts`.

Example:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dummyjson.com",
        pathname: "/image/**",
      },
    ],
  },
};

export default nextConfig;
```

Update the allowed hostname if the final seed uses a different image provider.

## Responsive Design

The interface is responsive across common screen sizes.

Product grids adapt between:

* One column on small screens
* Two columns on larger mobile screens
* Three columns on tablets
* Four columns on desktop screens

Cart and checkout layouts switch between stacked and multi-column layouts depending on screen width.

## Accessibility

The interface includes:

* Semantic labels
* Button descriptions
* Image alternative text
* Keyboard-friendly form submission
* Disabled control states
* Visible loading feedback
* Visible validation messages

Further accessibility improvements could include automated accessibility testing and more detailed screen-reader announcements.

## Engineering Decisions

### Why Next.js

Next.js provides:

* File-based routing
* Layout support
* Client and server component options
* Image optimization
* Route-level organization
* Production build tooling

### Why React Query

React Query was selected for backend server state because it provides:

* Caching
* Query invalidation
* Loading states
* Mutation handling
* Request deduplication
* Pagination support

### Why Zustand

Zustand is used only for small client-side authentication state.

It avoids placing backend collections such as products or cart items into a global client store.

### Why Axios Interceptors

Axios interceptors centralize:

* Access-token attachment
* Refresh behavior
* Request retries
* Session cleanup

This avoids duplicating authentication code in every service function.

### Why Separate Repositories

The frontend and backend are kept in separate repositories because they have:

* Independent dependencies
* Separate environment variables
* Separate build processes
* Independent deployment targets

For the current project scale, this keeps each application easy to review and run independently.

## Scope Decisions

The frontend includes patterns that directly support the assessment:

* Reusable components
* Typed API interactions
* Cached server state
* Automatic session renewal
* Loading and empty states
* Backend pagination
* Stock-aware controls
* Responsive layouts

It intentionally avoids unnecessary complexity such as:

* A large global Redux store
* Micro-frontends
* Complex design-system infrastructure
* Offline synchronization
* Real payment integration

These additions would not provide meaningful value for the current scope.

## Related Documentation

```text
docs/FRONTEND.md
docs/STATE_MANAGEMENT.md
docs/AUTHENTICATION.md
AI_USAGE.md
```

## Backend Repository

```text
<https://github.com/BaraaFr/ecommerce-backend>
```

Replace the placeholder with the final GitHub backend repository link.

## AI Usage

AI-assisted tools were used for brainstorming, planning, code suggestions, debugging, and documentation.

The complete disclosure is available in:

```text
AI_USAGE.md
```

## License

This project was created as a technical assessment and is intended for evaluation purposes.
