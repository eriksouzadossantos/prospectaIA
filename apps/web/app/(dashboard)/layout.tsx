import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Logo } from "@/components/auth/logo";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Segunda camada de proteção — o middleware já redireciona,
  // isto cobre o caso de a sessão expirar entre a checagem e a renderização.
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="grid min-h-screen grid-cols-[240px_1fr]">
      <aside className="flex flex-col border-r border-border">
        <div className="flex h-14 items-center border-b border-border px-4">
          <Logo />
        </div>
        <Sidebar />
      </aside>

      <div className="flex flex-col">
        <Topbar userEmail={user.email ?? ""} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
