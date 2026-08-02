import {
  type NextRequest,
  NextResponse,
} from "next/server";

const SESSION_COOKIE_NAME = "session_hint";

const protectedRoutes = [
  "/products",
  "/carts",
  "/wishlists",
  "/checkout",
];

const guestRoutes = ["/login"];

function matchesRoute(
  pathname: string,
  routes: string[],
): boolean {
  return routes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`),
  );
}

export function proxy(
  request: NextRequest,
) {
  const { pathname } = request.nextUrl;

  const hasSessionHint =
    request.cookies.has(
      SESSION_COOKIE_NAME,
    );

  const isProtectedRoute = matchesRoute(
    pathname,
    protectedRoutes,
  );

  const isGuestRoute = matchesRoute(
    pathname,
    guestRoutes,
  );

  if (
    isProtectedRoute &&
    !hasSessionHint
  ) {
    const loginUrl = new URL(
      "/login",
      request.url,
    );

    loginUrl.searchParams.set(
      "from",
      pathname,
    );

    return NextResponse.redirect(loginUrl);
  }

  if (
    isGuestRoute &&
    hasSessionHint
  ) {
    return NextResponse.redirect(
      new URL("/products", request.url),
    );
  }

  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(
        hasSessionHint
          ? "/products"
          : "/login",
        request.url,
      ),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};