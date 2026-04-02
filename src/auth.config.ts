import type { NextAuthConfig } from "next-auth";

import { authLogDebug, authLogInfo } from "@/lib/auth-debug";

/**
 * Shared NextAuth options used by both `middleware` (Edge) and `auth.ts` (Node).
 * Middleware must use the same secret + cookie name/options as the API route or sessions
 * will never be visible to `auth()` in middleware (open "private" routes on production).
 */
const useSecureCookies =
  process.env.MODE === "production" || process.env.AUTH_FORCE_SECURE_COOKIES === "true";

export default {
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  cookies: {
    sessionToken: {
      name: useSecureCookies ? "__Secure-next-auth.session-token" : "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: useSecureCookies,
      },
    },
  },
  providers: [],
  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      if (user) {
        token.id = user.id;
        authLogInfo("jwt:signIn", {
          userId: user.id,
          provider: account?.provider ?? "unknown",
          trigger: trigger ?? "initial",
        });
      }

      if (trigger === "update" && session) {
        authLogDebug("jwt:update", { trigger });
        if (session.name !== undefined) token.name = session.name;
        if (session.email !== undefined) token.email = session.email;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        if (token.name !== undefined) session.user.name = token.name as string;
        if (token.email !== undefined) session.user.email = token.email as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
