import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.companyId = (token.companyId as string) ?? "";
        session.user.email = (token.email as string) ?? session.user.email ?? "";
        session.user.companyName =
          (token.companyName as string) ?? session.user.name ?? "";
      }
      return session;
    },
  },
};
