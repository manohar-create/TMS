import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Providers, type CurrentUser } from "@/components/providers";
import { AppShell } from "@/components/app-shell/shell";
import type { Role } from "@/lib/enums";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const current: CurrentUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as Role,
    department: user.department,
    designation: user.designation,
    profilePicture: user.profilePicture,
  };

  return (
    <Providers user={current}>
      <AppShell>{children}</AppShell>
    </Providers>
  );
}
