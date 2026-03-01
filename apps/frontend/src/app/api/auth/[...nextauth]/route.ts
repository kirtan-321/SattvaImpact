import NextAuth from "next-auth";
import { JWT } from "next-auth/jwt";
import { Account } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  throw new Error(
    "Missing Google OAuth env. Copy apps/frontend/.env.example to apps/frontend/.env.local and set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET."
  );
}

const authOptions = {
  providers: [
    GoogleProvider({
      clientId: clientId,
      clientSecret: clientSecret,
      authorization: {
        params: {
          scope: "openid email profile",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }: { token: JWT; account: Account | null }) {
      if (account?.id_token) {
        (token as JWT & { id_token?: string }).id_token = account.id_token;
      }
      return token;
    },
    async session({ session, token }: { session: any; token: JWT }) {
      if ((token as JWT & { id_token?: string }).id_token) {
        (session as { id_token?: string }).id_token = (token as JWT & { id_token?: string }).id_token;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };