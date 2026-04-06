import NextAuth from "next-auth";

import { authLogDebug, authLogDenial } from "@/lib/auth-debug";

import authConfig from "./src/auth.config";

const { auth } = NextAuth(authConfig);

// Create an explicit middleware wrapper to define routing logic
export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { nextUrl } = req;
  const path = nextUrl.pathname;
  const userId = req.auth?.user?.id ?? null;

  // Define API routes that should be protected
  const isProtectedApiRoute = path.startsWith("/api/user") || path.startsWith("/api/protected");

  // Define frontend routes that should NOT be accessible when logged OUT
  const isProtectedRoute =
    path.startsWith("/home-dashboard") ||
    path.startsWith("/protected") ||
    path.startsWith("/dashboard");

  // Define routes that should NOT be accessible when logged IN (e.g. login/signup)
  const isAuthRoute =
    path.startsWith("/login") ||
    path.startsWith("/signup") ||
    path.startsWith("/forgotPassword") ||
    path.startsWith("/otp-verfication");

  authLogDebug("middleware:request", {
    path,
    isLoggedIn,
    userId,
    isProtectedApiRoute,
    isProtectedRoute,
    isAuthRoute,
    hasSecret: Boolean(process.env.AUTH_SECRET),
    nodeEnv: process.env.MODE,
  });

  // 1. Handle Protected API Routes
  if (isProtectedApiRoute && !isLoggedIn) {
    authLogDenial("middleware:deny", {
      path,
      reason: "protected_api_unauthorized",
      status: 401,
    });
    return new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 2. Handle Protected Frontend Routes
  if (isProtectedRoute && !isLoggedIn) {
    authLogDenial("middleware:deny", {
      path,
      reason: "protected_page_redirect_login",
      redirectTo: "/login",
    });
    return Response.redirect(new URL("/login", nextUrl));
  }

  // 3. Handle Auth Routes (prevent logged-in users from seeing login pages)
  if (isAuthRoute && isLoggedIn) {
    authLogDebug("middleware:redirect", {
      path,
      reason: "auth_page_while_logged_in",
      redirectTo: "/home-dashboard",
    });
    return Response.redirect(new URL("/home-dashboard?error=already_logged_in", nextUrl));
  }
});

// Exclude `/api/auth/*`: the auth() wrapper merges Set-Cookie from an internal
// "session" fetch into the middleware response. On sign-out that can re-apply the
// session cookie after the route clears it, so cookies look "stuck" in production.
// Auth routes still run via `src/app/api/auth/[...nextauth]/route.ts`.
export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico).*)",
  ],
};
