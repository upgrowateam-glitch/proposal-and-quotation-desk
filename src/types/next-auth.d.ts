import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      companyId: string;
      companyName: string;
      email: string;
      name?: string | null;
      image?: string | null;
    };
  }

  interface User {
    companyId?: string;
  }
}
