import NextAuth from "next-auth";
import type { AuthOptions } from "next-auth";
import Google from "next-auth/providers/google";

export const authOptions: AuthOptions = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      authorization: {
        params: { scope: "openid email profile" },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Persist the Google id_token in the JWT so /api/sync-backend can retrieve it via getToken()
      if (account?.id_token) {
        (token as Record<string, unknown>).id_token = account.id_token;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as typeof session.user & { id?: string }).id = token.sub;
        session.user.email = token.email ?? undefined;
        session.user.name = token.name ?? undefined;
        session.user.image = token.picture ?? undefined;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Allow /api/sync-backend callbackUrl to pass through unchanged
      if (url.includes("/api/sync-backend")) return url;
      // Keep relative URLs within the app
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === baseUrl) return url;
      } catch {
        // ignore malformed URLs
      }
      return baseUrl;
    },
  },
  pages: { signIn: "/login", error: "/login" },
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
};

export const nextAuthHandler = NextAuth(authOptions);
