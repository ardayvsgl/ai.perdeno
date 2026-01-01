"use client";

import { motion, Variants } from "framer-motion";
import {
  Calendar,
  Download, // Yeni ikon (Büyütme için)
  ImageIcon,
  Loader2,
  Maximize2,
  Sparkles,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

// Components
import { Topbar } from "@/components/Topbar";

// Stores
import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { galleryStore } from "@/stores/galleryStore";

// --- CONSTANTS ---
const ACCENT_COLOR = "#005F56";
const TEXT_COLOR = "#1A1A1A";
const BORDER_COLOR = "#E5E5E5";

// --- IMPROVED ANIMATION VARIANTS ---

// 1. Tipi buraya ekledik
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

// 2. Tipi buraya ekledik
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 50, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
      mass: 1,
    },
  },
};

// 3. HATA VEREN KISIM: Tipi buraya ekleyerek çözüyoruz
const cardHoverVariants: Variants = {
  hover: {
    y: -8,
    transition: {
      duration: 0.3,
      ease: "easeOut", // Artık TypeScript bunun geçerli bir Easing tipi olduğunu biliyor
    },
  },
};

const GalleryPage = observer(() => {
  const { session, isLoading: isAuthLoading } = authStore;
  const { images, isLoading: isGalleryLoading, fetchUserImages } = galleryStore;

  // Verileri Çek
  useEffect(() => {
    if (session?.user?.id && curtainStore.tokens === 0) {
      curtainStore.fetchUserTokens();
    }
    if (session?.user?.id && images.length === 0) {
      fetchUserImages();
    }
  }, [session]);

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Auth yükleniyor veya Galeri ilk defa yükleniyorsa Loader göster
  if (isAuthLoading || (isGalleryLoading && images.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2
          className="animate-spin"
          size={40}
          style={{ color: ACCENT_COLOR }}
        />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen font-sans bg-gray-50 pb-20"
      style={{ color: TEXT_COLOR }}
    >
      <Topbar />

      <main className="mx-auto w-full max-w-7xl px-4 py-10">
        {/* Page Title - Animated */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
              Your Design History
            </h1>
            <p className="text-gray-500 mt-2 text-lg">
              View and download your previously generated curtain designs.
            </p>
          </div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/"
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold shadow-lg shadow-teal-900/20 transition-all"
              style={{ backgroundColor: ACCENT_COLOR }}
            >
              <Sparkles size={20} />
              New Design
            </Link>
          </motion.div>
        </motion.div>

        {/* Empty State - Animated */}
        {!isGalleryLoading && images.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-[2rem] border border-dashed border-gray-300 shadow-sm"
          >
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <ImageIcon size={48} className="text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              No designs yet
            </h3>
            <p className="text-gray-500 max-w-md mx-auto text-lg leading-relaxed">
              Upload a room photo and start generating curtain designs to see
              them here.
            </p>
            <Link
              href="/"
              className="mt-8 font-bold text-lg hover:underline flex items-center gap-2"
              style={{ color: ACCENT_COLOR }}
            >
              Go to Generator &rarr;
            </Link>
          </motion.div>
        )}

        {/* Gallery Grid (IMPROVED ANIMATION) */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {images.map((item) => (
            <motion.div
              key={item.id}
              variants={itemVariants} // Giriş animasyonu
              whileHover="hover" // Hover durumunu aktifleştir
              className="group bg-white rounded-3xl overflow-hidden border shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col"
              style={{ borderColor: BORDER_COLOR }}
            >
              {/* Ana Kart Hover Animasyonu */}
              <motion.div
                variants={cardHoverVariants}
                className="flex flex-col h-full"
              >
                {/* Image Area */}
                <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                  <Image
                    src={item.generated_image_url || "/placeholder.png"}
                    alt={item.prompt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  {/* Hover Overlay - İyileştirilmiş Butonlar */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-4 backdrop-blur-[3px]">
                    {/* Büyütme Butonu */}
                    <motion.button
                      whileHover={{ scale: 1.15, rotate: 5 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() =>
                        window.open(item.generated_image_url, "_blank")
                      }
                      className="p-3.5 bg-white/90 backdrop-blur rounded-full text-gray-800 hover:text-teal-700 shadow-xl transition-colors"
                      title="View Full Size"
                    >
                      <Maximize2 size={22} />
                    </motion.button>

                    {/* İndirme Butonu */}
                    <motion.button
                      whileHover={{ scale: 1.15, rotate: -5 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() =>
                        handleDownload(
                          item.generated_image_url,
                          `curtain-design-${item.id}.png`
                        )
                      }
                      className="p-3.5 bg-white/90 backdrop-blur rounded-full text-gray-800 hover:text-teal-700 shadow-xl transition-colors"
                      title="Download to Local"
                    >
                      <Download size={22} />
                    </motion.button>
                  </div>

                  {/* Date Badge */}
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                    <Calendar size={12} />
                    {new Date(item.created_at).toLocaleDateString()}
                  </div>
                </div>

                {/* Info Area */}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="w-2 h-2 rounded-full ring-2 ring-offset-1"
                        style={{
                          backgroundColor: ACCENT_COLOR,
                        }}
                      ></span>
                      <p
                        className="text-xs font-extrabold uppercase tracking-widest"
                        style={{ color: ACCENT_COLOR }}
                      >
                        Prompt
                      </p>
                    </div>
                    <p
                      className="text-sm font-medium text-gray-700 line-clamp-3 leading-relaxed"
                      title={item.prompt}
                    >
                      {item.prompt}
                    </p>
                  </div>

                  {/* Footer - Sadece ID kaldı */}
                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center">
                    <div className="text-[11px] text-gray-400 font-mono bg-gray-100/50 px-3 py-1.5 rounded-md font-semibold tracking-wider uppercase">
                      ID: {item.id.slice(0, 8)}
                    </div>
                    {/* Original Link kaldırıldı */}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>
      </main>
    </div>
  );
});

export default GalleryPage;
