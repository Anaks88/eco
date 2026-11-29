import { StoreShell } from "@/components/store/store-shell";
import { getCurrentUser } from "@/lib/auth/session";

export default async function StoreLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  let user = null;
  try {
    const current = await getCurrentUser();
    user = current ? { id: current.id, name: current.name, email: current.email, role: current.role } : null;
  } catch {
    // The catalog shell can render before Turso credentials are configured.
  }
  return <StoreShell user={user}>{children}</StoreShell>;
}
