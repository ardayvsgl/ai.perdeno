"use client";

import { authStore } from "@/stores/authStore";
import { Loader2 } from "lucide-react";
import { observer } from "mobx-react-lite";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// --- AYARLAR ---
// Giriş yapmış kullanıcının GİREMEMESİ gereken sayfalar
const GUEST_ONLY_ROUTES = ["/login", "/register"];

// Sadece giriş yapmış kullanıcıların GİREBİLECEĞİ sayfalar
// "/" ana sayfa olduğu için protected sayıyoruz.
// Eğer "/about" gibi public sayfaların varsa onları buraya EKLEME.
const PROTECTED_ROUTES = ["/", "/gallery"];

export const AuthGuard = observer(
  ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const pathname = usePathname();
    const { session, isLoading } = authStore;

    useEffect(() => {
      if (isLoading) return; // Yükleniyorsa bekle

      // 1. Durum: Kullanıcı giriş yapmış ama Login/Register sayfasına girmeye çalışıyor
      if (session && GUEST_ONLY_ROUTES.includes(pathname)) {
        router.replace("/"); // Ana sayfaya at
      }

      // 2. Durum: Kullanıcı giriş YAPMAMIŞ ama korumalı sayfaya girmeye çalışıyor
      // (Ana sayfa veya ilerde ekleyeceğin dashboard vb.)
      if (
        !session &&
        (PROTECTED_ROUTES.includes(pathname) ||
          pathname.startsWith("/dashboard"))
      ) {
        router.replace("/login"); // Login'e at
      }
    }, [isLoading, session, pathname, router]);

    // --- RENDER ---

    // Yüklenme sırasında veya yönlendirme yapılırken içeriği gösterme
    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white">
          <Loader2 className="animate-spin text-[#005F56]" size={40} />
        </div>
      );
    }

    // Eğer giriş yapmamışsa ve korumalı sayfadaysa (redirect gerçekleşene kadar) boş dön
    if (!session && PROTECTED_ROUTES.includes(pathname)) {
      return null;
    }

    // Eğer giriş yapmışsa ve guest sayfadaysa (redirect gerçekleşene kadar) boş dön
    if (session && GUEST_ONLY_ROUTES.includes(pathname)) {
      return null;
    }

    // Sorun yoksa sayfayı render et
    return <>{children}</>;
  }
);
