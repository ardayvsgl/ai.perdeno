"use client";

import { usePathname } from "next/navigation";
import { AuthGuard } from "./AuthGuard";
import { Topbar } from "./Topbar";

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();

  // Topbar'ın GİZLENMESİ gereken sayfalar
  const hideTopbarRoutes = ["/login", "/register"];
  const showTopbar = !hideTopbarRoutes.includes(pathname);

  return (
    <AuthGuard>
      {/* Eğer auth sayfası değilse Topbar'ı göster */}
      {showTopbar && <Topbar />}
      {children}
    </AuthGuard>
  );
};
