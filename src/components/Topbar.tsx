"use client";

import { Coins, LayoutGrid, LogOut, Wand2 } from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// Stores
import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";

// Renk Sabitleri
const ACCENT_COLOR = "#005F56";

export const Topbar = observer(() => {
  const router = useRouter();
  const pathname = usePathname();
  const { tokens } = curtainStore;

  const handleLogout = async () => {
    await authStore.logout();
    router.push("/login");
  };

  // Navigasyon Linkleri
  const navLinks = [
    { name: "Generator", href: "/", icon: <Wand2 size={18} /> },
    { name: "My Gallery", href: "/gallery", icon: <LayoutGrid size={18} /> },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
      <div className="mx-auto w-full max-w-7xl px-4 h-16 flex items-center justify-between">
        {/* SOL: LOGO & NAV */}
        <div className="flex items-center gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-8 h-8">
              <Image
                src="/logo.png"
                alt="Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 hidden sm:block">
              Perdeno<span style={{ color: ACCENT_COLOR }}>AI</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-teal-50 text-[#005F56]"
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  {link.icon}
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* SAĞ: TOKEN & USER ACTIONS */}
        <div className="flex items-center gap-4">
          {/* Token Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-sm font-bold shadow-sm">
            <Coins size={16} className="fill-amber-500 stroke-amber-700" />
            <span>{tokens} Tokens</span>
          </div>

          <div className="h-6 w-px bg-gray-200 mx-1 hidden sm:block"></div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors text-sm font-medium"
            title="Logout"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
});
