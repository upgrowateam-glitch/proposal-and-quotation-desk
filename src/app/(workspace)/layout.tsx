import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/AppShell";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.companyId) {
    redirect("/login");
  }

  return (
    <AppShell
      companyName={session.user.companyName || session.user.name || "Company"}
      email={session.user.email}
    >
      {children}
    </AppShell>
  );
}
