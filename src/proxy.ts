import { type NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "auth_token";

const protectedRoutes = [
  "/products",
  "/cart",
  "/wishlist",
  "/checkout",
  "/orders",
];

const guestRoutes = ["/login"];

function matchesRoute(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  const isProtectedRoute = matchesRoute(pathname, protectedRoutes);
  const isGuestRoute = matchesRoute(pathname, guestRoutes);

  // Redirect unauthenticated users away from protected pages.
  if (isProtectedRoute && !token) {
    const loginUrl = new URL("/login", request.url);

    // Save the requested URL so we can return after login.
    loginUrl.searchParams.set("from", pathname);

    return NextResponse.redirect(loginUrl);
  }

  // Prevent authenticated users from reopening the login page.
  if (isGuestRoute && token) {
    return NextResponse.redirect(new URL("/products", request.url));
  }

  // Redirect the root page according to authentication state.
  if (pathname === "/") {
    const destination = token ? "/products" : "/login";

    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Exclude:
     * - API routes
     * - Next.js static files
     * - Next.js image optimization
     * - favicon and public assets
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};