"use client";

import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { AnimatePresence, motion } from "framer-motion";
import { Coins, LayoutGrid, LogOut, Plus, Wand2 } from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// Constant kaldırıldı -> CSS Variables kullanılıyor.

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
    // border-gray-100 -> border-borderLine
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-borderLine">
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
            {/* text-gray-900 -> text-main, ACCENT_COLOR -> text-brand */}
            <span className="text-xl font-bold tracking-tight text-main hidden sm:block">
              Perdeno<span className="text-brand">AI</span>
            </span>
          </Link>

          {/* Navigasyon */}
          {/* border-gray-100 -> border-borderLine */}
          <nav className="hidden md:flex items-center p-1 bg-gray-50/50 rounded-full border border-borderLine">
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
                      // style={{ backgroundColor: ACCENT_COLOR }} -> className="bg-brand"
                      className="absolute inset-0 rounded-full -z-10 shadow-sm bg-brand"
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
          {/* bg-emerald-50/80 -> bg-brand/5, border-emerald... -> border-brand/10 */}
          <div className="group flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full bg-brand/5 border border-brand/10 hover:border-brand/30 transition-all cursor-default">
            {/* İkon */}
            <Coins
              size={16}
              // style={{ color: ACCENT_COLOR }} -> className="text-brand"
              className="opacity-80 shrink-0 text-brand"
            />

            {/* Sayaç */}
            <div className="flex items-center h-5 overflow-hidden min-w-6 px-1 justify-center">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={tokens}
                  initial={{ y: 15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -15, opacity: 0 }}
                  // text-emerald-950 -> text-brand
                  className="font-bold text-sm text-brand whitespace-nowrap"
                >
                  {tokens}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Plus Button (Minimal) */}
            <motion.button
              // whileHover için backgroundColor yerine CSS hover classları kullanıyoruz
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              // border-emerald-100 -> border-brand/20
              // text-brand ve hover:bg-brand hover:text-white eklendi
              className="cursor-pointer w-6 h-6 rounded-full flex items-center justify-center transition-colors bg-white shadow-sm border border-brand/20 shrink-0 text-brand hover:bg-brand hover:text-white"
            >
              <Plus size={14} strokeWidth={3} />
            </motion.button>
          </div>

          {/* Divider */}
          <div className="h-6 w-px bg-borderLine hidden sm:block"></div>

          {/* Logout - KIRMIZI hover efekti (Semantic Danger rengi olduğu için brand rengi yapmıyoruz) */}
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
