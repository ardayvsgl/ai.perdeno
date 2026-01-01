"use client";

import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { AnimatePresence, motion } from "framer-motion";
import { Coins, LayoutGrid, LogOut, Plus, Wand2 } from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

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
    <header className="sticky top-0 z-50 w-full">
      {/* --- BACKGROUND LAYERS --- */}

      {/* DÜZELTME: Opaklık (white/90) ve Blur kaldırıldı. Artık Tam Beyaz (bg-white). */}
      <div className="absolute inset-0 bg-white border-b border-gray-200 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)]" />

      {/* 2. Üst Gradient Çizgi (Marka Dokunuşu - Aynen Korundu) */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand to-transparent opacity-40" />

      {/* --- CONTENT --- */}
      <div className="relative mx-auto w-full max-w-7xl px-4 h-16 md:h-20 flex items-center justify-between">
        {/* SOL: LOGO & NAV */}
        <div className="flex items-center gap-8 lg:gap-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ scale: 1.05, rotate: -5 }}
              whileTap={{ scale: 0.95 }}
              className="relative w-9 h-9 drop-shadow-sm"
            >
              <Image
                src="/logo.png"
                alt="Logo"
                fill
                className="object-contain"
                priority
              />
            </motion.div>
            <span className="text-xl font-extrabold tracking-tight text-main hidden sm:block">
              Perdeno<span className="text-brand">AI</span>
            </span>
          </Link>

          {/* Navigasyon (Pill Style) */}
          <nav className="hidden md:flex items-center p-1.5 bg-gray-50 rounded-full border border-gray-200 shadow-inner">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-5 py-2 text-sm font-semibold rounded-full transition-all duration-300 z-10 flex items-center gap-2 ${
                    isActive
                      ? "text-white shadow-md shadow-brand/20"
                      : "text-gray-500 hover:text-gray-900 hover:bg-white/80"
                  }`}
                >
                  {/* Aktif Tab Animasyonu */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 rounded-full -z-10 bg-brand"
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 25,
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

        {/* SAĞ: TOKEN & ACTIONS */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Token Badge */}
          <div className="group flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full bg-gray-50 border border-gray-200 shadow-sm hover:shadow-md hover:border-brand/30 transition-all duration-300 cursor-default">
            {/* İkon */}
            <div className="w-5 h-5 flex items-center justify-center rounded-full bg-brand/10 text-brand">
              <Coins size={14} strokeWidth={2.5} />
            </div>

            {/* Sayaç */}
            <div className="flex items-center h-5 overflow-hidden min-w-[20px] justify-center px-1">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={tokens}
                  initial={{ y: 15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -15, opacity: 0 }}
                  className="font-bold text-sm text-gray-700 whitespace-nowrap"
                >
                  {tokens}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Plus Button */}
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              className="cursor-pointer w-6 h-6 rounded-full flex items-center justify-center transition-colors bg-brand text-white shadow-sm hover:bg-brand/90"
            >
              <Plus size={14} strokeWidth={3} />
            </motion.button>
          </div>

          {/* Divider */}
          <div className="h-8 w-[1px] bg-gradient-to-b from-transparent via-gray-200 to-transparent hidden sm:block"></div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="cursor-pointer relative flex items-center justify-center w-10 h-10 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all duration-300 group overflow-hidden"
            title="Logout"
          >
            <LogOut
              size={20}
              className="relative z-10 group-hover:scale-110 transition-transform"
            />
          </button>
        </div>
      </div>
    </header>
  );
});
