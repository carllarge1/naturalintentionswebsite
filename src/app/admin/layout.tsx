import { connection } from "next/server";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  // Authoritative gate: only the owner account (admin role + owner email).
  const user = await requireAdmin();

  return (
    <div className="min-h-screen bg-cream-dark/30 lg:flex">
      <AdminSidebar email={user.email} />
      <div className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-6xl p-5 sm:p-8 lg:p-10">
          {children}
        </div>
      </div>
    </div>
  );
}
