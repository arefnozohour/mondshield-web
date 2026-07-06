import { RequireAuth } from "@/components/auth/RequireAuth";
import { RequireAdmin } from "@/components/auth/RequireAdmin";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <RequireAdmin>
        <div className="flex w-full min-h-screen bg-bg">
          <Sidebar variant="admin" />
          <div className="min-w-0 flex flex-col flex-1">
            <TopBar variant="admin" />
            <div className="flex-1 p-[18px] lg:p-7">{children}</div>
            <MobileNav variant="admin" />
          </div>
        </div>
      </RequireAdmin>
    </RequireAuth>
  );
}
