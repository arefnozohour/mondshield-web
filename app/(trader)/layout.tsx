import { RequireAuth } from "@/components/auth/RequireAuth";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function TraderLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="flex w-full min-h-screen bg-bg">
        <Sidebar variant="trader" />
        <div className="min-w-0 flex flex-col flex-1">
          <TopBar variant="trader" />
          <div className="flex-1 p-[18px] lg:p-7">{children}</div>
          <MobileNav variant="trader" />
        </div>
      </div>
    </RequireAuth>
  );
}
