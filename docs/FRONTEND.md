# Frontend Architecture

## Overview

The frontend is built with Next.js, React, and TypeScript.

It provides the customer-facing interface for the mini e-commerce platform and communicates with a separate Node.js backend through a REST API.

The frontend supports:

* User authentication
* Product browsing
* Product search
* Backend pagination
* Product detail viewing
* Variant selection
* Shopping-cart management
* Wishlist management
* Checkout
* Order confirmation
* Automatic authentication-session restoration

The implementation separates user-interface components, server-state management, authentication state, and HTTP communication to keep the code organized and maintainable.

---

## Technology Stack

| Technology           | Responsibility                    |
| -------------------- | --------------------------------- |
| Next.js              | Application framework and routing |
| React                | User-interface rendering          |
| TypeScript           | Static typing                     |
| Tailwind CSS         | Utility-based styling             |
| shadcn/ui            | Reusable interface components     |
| TanStack React Query | Backend server-state management   |
| Zustand              | Authentication client state       |
| Axios                | Backend API communication         |
| Lucide React         | Icons                             |

---

## Architecture

The frontend follows the following general flow:

```text
Page
  ↓
Reusable Component
  ↓
React Query Hook
  ↓
API Service
  ↓
Configured Axios Client
  ↓
Backend REST API
```

Each layer has a specific responsibility.

### Pages

Pages represent application routes and coordinate the data required for each screen.

Examples include:

```text
/login
/products
/products/:id
/carts
/wishlists
/checkout
```

Pages are responsible for:

* Rendering route-level layouts
* Calling React Query hooks
* Handling navigation
* Combining reusable components
* Displaying loading, empty, and error states

Pages should not contain direct Axios configuration or complicated backend communication logic.

### Components

Reusable components handle smaller interface responsibilities.

Examples include:

* Product cards
* Product variant selectors
* Cart-item rows
* Quantity controls
* Wishlist buttons
* Pagination controls
* Loading skeletons
* Error and empty states

Keeping these elements reusable reduces duplication between pages.

### Hooks

Custom hooks connect components to React Query.

Examples include:

```text
useGetProducts
useGetProduct
useGetCartItems
useAddToCart
useUpdateCartItem
useRemoveFromCart
useGetWishlist
useAddToWishlist
useRemoveFromWishlist
useCheckout
```

Hooks manage:

* Queries
* Mutations
* Query keys
* Cache invalidation
* Loading state
* Error state

### API Services

API service functions contain individual backend requests.

Example:

```ts
export async function getProducts(
  params: GetProductsParams,
) {
  const response = await apiClient.get(
    "/products",
    {
      params,
    },
  );

  return response.data;
}
```

Services use the configured Axios client rather than creating separate Axios instances for every feature.

### State Store

Zustand manages the current authentication session.

It stores:

```text
accessToken
user
initialized
```

Products, cart items, and wishlist records are not stored in Zustand because they are backend server state.

They are managed by React Query instead.

---

## Routing

Next.js file-based routing is used to organize screens.

A representative structure is:

```text
src/app/
├── login/
│   └── page.tsx
├── products/
│   ├── page.tsx
│   └── [id]/
│       └── page.tsx
├── carts/
│   └── page.tsx
├── wishlists/
│   └── page.tsx
├── checkout/
│   └── page.tsx
├── layout.tsx
└── page.tsx
```

Dynamic product routes use the product identifier:

```text
/products/:id
```

The product-listing page navigates to the detail page when a product is selected.

---

## Main Screens

## Login Page

The login page provides:

* Email input
* Password input
* Client-side validation
* Password visibility control
* Loading feedback
* Backend authentication-error display
* Redirect after successful login

The page does not directly store authentication cookies.

After successful login, the backend creates the refresh-token cookie and the frontend stores the returned access token in Zustand.

---

## Product Listing Page

The product-listing page displays the available products in a responsive grid.

Each item displays:

* Product image
* Product title
* Price
* Variant information where appropriate
* Wishlist state where appropriate

The page also supports:

* Search
* Backend pagination
* Loading skeletons
* Empty search results
* Request errors
* Retry behavior

The backend remains responsible for filtering and pagination.

---

## Product Detail Page

The product-detail page displays:

* Product image
* Product title
* Full description
* Selected variant
* Selected variant price
* Selected variant stock
* Variant attributes
* Add-to-cart action
* Add-to-wishlist action

When the selected variant changes, the displayed price and available stock are updated.

The selected variant ID is sent to the backend when adding the product to the cart.

---

## Cart Page

The cart page displays:

* Product information
* Selected variant attributes
* Unit price
* Quantity
* Item subtotal
* Cart total
* Quantity controls
* Remove action
* Checkout navigation

The frontend prevents obviously invalid quantity interactions by disabling controls when:

```text
quantity <= 1
```

or:

```text
quantity >= variant stock
```

These controls improve usability, but the backend still performs the authoritative stock validation.

Cart items are displayed using a stable order so that quantity updates do not visually rearrange the list.

---

## Wishlist Page

The wishlist is presented as a separate screen.

It allows users to:

* View saved products
* Remove products
* Open product details
* Optionally move products into the cart

Wishlist operations are synchronized with the backend using React Query mutations and cache invalidation.

---

## Checkout Page

The checkout page allows the user to review:

* Cart products
* Selected variants
* Quantities
* Subtotals
* Final total

The Place Order action calls the backend checkout endpoint.

After a successful response, the frontend:

1. Invalidates or clears the cart query.
2. Displays the order confirmation.
3. Shows the generated order number.
4. Shows the purchased items and total.

No real payment integration is included.

---

## Server-State Management

TanStack React Query manages data retrieved from the backend.

This includes:

* Product lists
* Product details
* Cart content
* Wishlist content
* Checkout mutations

React Query was selected because backend data has different requirements from local interface state.

It provides:

* Caching
* Request deduplication
* Loading states
* Error states
* Background refetching
* Mutation handling
* Query invalidation
* Pagination support

---

## Query Keys

Query keys include all values that affect the returned result.

Example product query:

```ts
[
  "products",
  page,
  perPage,
  searchQuery,
]
```

When the page or search value changes, React Query retrieves the matching backend result.

Example cart query:

```ts
["cart"]
```

Example wishlist query:

```ts
["wishlist"]
```

Consistent query keys make invalidation predictable.

---

## Mutations and Cache Invalidation

After a successful mutation, related queries are invalidated.

Example:

```ts
queryClient.invalidateQueries({
  queryKey: ["cart"],
});
```

This pattern is used after operations such as:

* Adding a cart item
* Updating quantity
* Removing an item
* Changing a variant
* Completing checkout
* Adding a wishlist item
* Removing a wishlist item

The backend remains the source of truth.

The frontend does not assume a mutation succeeded before receiving a successful response.

---

## Product Search

Product search uses a debounced value.

Example flow:

```text
User types
    ↓
Wait approximately 500 milliseconds
    ↓
Update the search query
    ↓
Reset page to 1
    ↓
React Query requests filtered products
```

Debouncing reduces unnecessary API calls while the user is still typing.

When the search changes, pagination returns to the first page so the user does not request an invalid page from the filtered result.

---

## Backend Pagination

Pagination is controlled by the backend.

The frontend sends:

```text
page
per_page
search_query
```

Example:

```http
GET /products?page=1&per_page=15&search_query=shirt
```

The backend returns the product records and metadata:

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

The frontend uses this metadata to control:

* Page buttons
* Previous button
* Next button
* Active page
* Product-count text

The frontend does not download all products and paginate them locally.

---

## Authentication State

The frontend uses Zustand for authentication state.

A simplified store shape is:

```ts
interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  initialized: boolean;

  setSession: (
    accessToken: string,
    user: AuthUser,
  ) => void;

  clearSession: () => void;

  setInitialized: (
    initialized: boolean,
  ) => void;
}
```

The access token is stored in memory only.

It is not persisted to:

```text
localStorage
sessionStorage
JavaScript-readable authentication cookies
```

The refresh token is managed by the backend through an `HttpOnly` cookie.

---

## Axios Client

Regular backend requests use one shared Axios client:

```ts
apiClient
```

The client manages:

* Backend base URL
* Credential cookies
* Authorization headers
* Access-token refresh
* Failed-request retries
* Session cleanup

A request interceptor attaches the access token:

```ts
apiClient.interceptors.request.use(
  (config) => {
    const accessToken =
      useAuthStore.getState().accessToken;

    if (accessToken) {
      config.headers.Authorization =
        `Bearer ${accessToken}`;
    }

    return config;
  },
);
```

Feature services therefore use simple calls:

```ts
apiClient.get("/products");
apiClient.get("/carts");
apiClient.post("/carts/items", payload);
```

They do not manually add authentication headers.

---

## Automatic Token Refresh

When an access token expires:

```text
Protected request returns 401
        ↓
Axios calls the refresh endpoint
        ↓
Browser sends the HttpOnly refresh cookie
        ↓
Backend returns a new access token
        ↓
Zustand is updated
        ↓
Axios retries the original request
```

A shared refresh promise prevents multiple refresh requests from occurring simultaneously.

This is important when multiple requests fail with `401` at the same time.

---

## Session Bootstrap

Because the access token is stored in memory, it disappears after a browser reload.

An authentication bootstrap component restores the session:

```text
Application starts
        ↓
Check whether a session may exist
        ↓
Call refresh endpoint
        ↓
Receive new access token and user
        ↓
Store session in Zustand
        ↓
Mark authentication as initialized
```

While this process runs, the application can display:

```text
Restoring session...
```

The login page avoids unnecessary refresh requests when no session exists.

---

## Route Protection

The Next.js proxy provides navigation-level route gating.

Protected routes include pages such as:

```text
/products
/carts
/wishlists
/checkout
```

The guest route is:

```text
/login
```

Typical behavior:

```text
No session hint + protected route
→ redirect to /login

Session hint + login route
→ redirect to /products
```

The session hint only improves navigation behavior.

The backend remains responsible for securely protecting API data.

---

## Logout

The frontend logout flow:

```text
Call backend logout endpoint
        ↓
Backend revokes refresh session
        ↓
Backend clears cookies
        ↓
Clear Zustand session
        ↓
Clear React Query cache
        ↓
Redirect to /login
```

The local session is cleared even if the backend logout request fails.

This prevents stale authentication data from remaining in the browser.

---

## Loading States

Loading states are provided for major data requests.

Examples include:

* Product grid skeletons
* Cart row skeletons
* Login button loading state
* Checkout submission state
* Session restoration state

Loading feedback prevents the interface from appearing unresponsive.

---

## Empty States

Dedicated empty states are shown when:

* Product search has no results
* Cart is empty
* Wishlist is empty

Empty states provide an explanation and an appropriate next action.

Example:

```text
Your cart is empty.
Browse products
```

---

## Error States

The frontend handles errors from:

* Login
* Product loading
* Cart loading
* Wishlist loading
* Mutations
* Checkout
* Session refresh

Backend messages are read from Axios errors when available:

```ts
error.response?.data?.message
```

Fallback messages are used when the backend does not provide a readable response.

Retry actions are provided for important queries.

---

## Form Validation

The login form validates:

* Required email
* Email format
* Required password
* Minimum password length

Passwords are not trimmed before submission because spaces can be valid password characters.

Backend validation remains required even when frontend validation succeeds.

---

## Responsive Design

The product grid adapts to the available screen width.

A representative layout is:

```text
Small screen: 1 column
Medium screen: 2 columns
Tablet: 3 columns
Desktop: 4 columns
```

The cart and checkout pages use stacked layouts on smaller devices and multi-column layouts on wider screens.

---

## Styling

Tailwind CSS is used for layout, spacing, typography, responsiveness, and interaction states.

shadcn/ui provides reusable primitives such as:

* Buttons
* Inputs
* Alerts
* Badges
* Separators
* Skeletons
* Pagination

Using reusable components keeps visual behavior consistent across pages.

---

## Image Handling

Next.js `Image` is used for product images.

Remote image domains are configured in `next.config.ts`.

Example:

```ts
const nextConfig = {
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
```

Fallback content is displayed when a product does not have a valid image URL.

---

## Accessibility Considerations

The interface includes:

* Form labels
* Image alternative text
* Button labels
* Disabled control states
* Visible validation errors
* Keyboard form submission
* Loading feedback
* Semantic page headings

Quantity and removal buttons use accessible descriptions such as:

```text
Increase quantity
Decrease quantity
Remove item
```

---

## Engineering Decisions

## Why Next.js

Next.js was selected because it provides:

* File-based routing
* Shared layouts
* Dynamic routes
* Image optimization
* Production build tooling
* Flexible client and server rendering

The project mainly uses client components for interactive e-commerce flows.

## Why React Query

React Query is used because products, carts, wishlists, and orders are backend-owned data.

It provides a clearer solution than manually synchronizing this information in a global store.

## Why Zustand

Zustand is used for the small amount of frontend-owned authentication state.

It avoids introducing a larger state-management solution for a limited use case.

## Why Axios

Axios provides:

* Reusable client configuration
* Request interceptors
* Response interceptors
* Credential-cookie support
* Request retry handling

This allows the authentication workflow to remain centralized.

## Why Backend Pagination

Backend pagination avoids transferring unnecessary records and ensures that filtering, counting, and ordering are controlled by the database.

Even though the assessment contains only 15 products, this structure demonstrates a scalable data-fetching pattern without adding significant complexity.

---

## Scope Decisions

The frontend uses production-oriented patterns where they directly improve the required flows:

* Typed components
* Reusable hooks
* Cached server state
* Automatic access-token renewal
* Loading and error handling
* Backend pagination
* Responsive layouts
* Centralized API communication

It intentionally avoids unnecessary complexity such as:

* Redux for all application data
* Micro-frontends
* Offline-first synchronization
* Complex animation systems
* Real payment processing
* A large custom design system

The selected architecture remains appropriate for the size of the assessment while allowing future extension.

---

## Related Documentation

Additional details are available in:

```text
README.md
docs/AUTHENTICATION.md
AI_USAGE.md
```
