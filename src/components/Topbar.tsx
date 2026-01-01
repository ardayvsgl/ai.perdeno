"use client";

import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { AnimatePresence, motion } from "framer-motion";
import { Coins, LayoutGrid, LogOut, Plus, Wand2 } from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// Marka Rengi
const ACCENT_COLOR = "#005F56";

export const Topbar = observer(() => {
  const router = useRouter();
  const pathname = usePathname();
  const { tokens } = curtainStore;

  const handleLogout = async () => {
    await authStore.logout();
    router.push("/login");
  };

  const navLinks = [
    { name: "Generator", href: "/generator", icon: <Wand2 size={18} /> },
    { name: "My Gallery", href: "/gallery", icon: <LayoutGrid size={18} /> },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
      <div className="mx-auto w-full max-w-7xl px-4 h-16 md:h-20 flex items-center justify-between">
        {/* --- SOL: LOGO & NAV --- */}
        <div className="flex items-center gap-8 lg:gap-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative w-8 h-8"
            >
              <Image
                src="/logo.png"
                alt="Logo"
                fill
                className="object-contain"
                priority
              />
            </motion.div>
            <span className="text-xl font-bold tracking-tight text-gray-900 hidden sm:block">
              Perdeno<span style={{ color: ACCENT_COLOR }}>AI</span>
            </span>
          </Link>

          {/* Navigasyon */}
          <nav className="hidden md:flex items-center p-1 bg-gray-50/50 rounded-full border border-gray-100">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-5 py-2 text-sm font-medium rounded-full transition-colors duration-300 z-10 flex items-center gap-2 ${
                    isActive
                      ? "text-white"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  {/* Yeşil Slider Arkaplan */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 rounded-full -z-10 shadow-sm"
                      style={{ backgroundColor: ACCENT_COLOR }}
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 30,
                      }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    {link.icon}
                    {link.name}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* --- SAĞ: TOKEN & ACTIONS --- */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* SADE TOKEN GÖRÜNÜMÜ */}
          <div className="group flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full bg-emerald-50/80 border border-emerald-100/50 hover:border-emerald-200 transition-all cursor-default">
            {/* İkon */}
            <Coins
              size={16}
              style={{ color: ACCENT_COLOR }}
              className="opacity-80 shrink-0"
            />

            {/* Sayaç - Genişlik Otomatik (min-w-6 ile en az 24px) */}
            <div className="flex items-center h-5 overflow-hidden min-w-6 px-1 justify-center">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={tokens}
                  initial={{ y: 15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -15, opacity: 0 }}
                  className="font-bold text-sm text-emerald-950 whitespace-nowrap"
                >
                  {tokens}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Plus Button (Minimal) */}
            <motion.button
              whileHover={{
                scale: 1.1,
                backgroundColor: ACCENT_COLOR,
                color: "#fff",
              }}
              whileTap={{ scale: 0.9 }}
              className="cursor-pointer w-6 h-6 rounded-full flex items-center justify-center transition-colors bg-white shadow-sm border border-emerald-100 shrink-0"
              style={{ color: ACCENT_COLOR }}
            >
              <Plus size={14} strokeWidth={3} />
            </motion.button>
          </div>

          <div className="h-6 w-px bg-gray-200 hidden sm:block"></div>

          {/* Logout - KIRMIZI hover efekti */}
          <button
            onClick={handleLogout}
            className="cursor-pointer flex items-center gap-2 text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200 p-2 rounded-lg group"
            title="Logout"
          >
            <LogOut
              size={20}
              className="group-hover:stroke-red-600 transition-colors"
            />
          </button>
        </div>
      </div>
    </header>
  );
});
