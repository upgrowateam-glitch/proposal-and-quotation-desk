import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { signInSchema } from "@/lib/validation";
import {
  createCompanyRecord,
  findCompanyByEmail,
} from "@/lib/db/company-store";

const providers = [
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
      ]
    : []),
  Credentials({
    name: "Email and Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(rawCredentials) {
      const parsed = signInSchema.safeParse(rawCredentials);
      if (!parsed.success) return null;

      const { email, password } = parsed.data;
      const company = await findCompanyByEmail(email);
      if (!company || !company.passwordHash) return null;

      const isValid = await bcrypt.compare(password, company.passwordHash);
      if (!isValid) return null;

      return {
        id: company.companyId,
        email: company.email,
        name: company.companyName,
        companyId: company.companyId,
      };
    },
  }),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const normalizedEmail = user.email.toLowerCase();
        const existing = await findCompanyByEmail(normalizedEmail);
        if (!existing) {
          await createCompanyRecord({
            email: normalizedEmail,
            companyName: user.name || normalizedEmail.split("@")[0],
            authProvider: "google",
            logoUrl: user.image ?? "",
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const company = await findCompanyByEmail(user.email);
        if (company) {
          token.companyId = company.companyId;
          token.email = company.email;
          token.companyName = company.companyName;
        }
      }
      return token;
    },
  },
});
