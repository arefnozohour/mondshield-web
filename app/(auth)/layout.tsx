import { AuthBrandPanel } from "@/components/layout/AuthBrandPanel";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full min-h-screen bg-bg">
      <AuthBrandPanel />
      <div className="flex-1 flex items-center justify-center p-8 lg:p-10">
        <div className="w-full max-w-[360px]">{children}</div>
      </div>
    </div>
  );
}
