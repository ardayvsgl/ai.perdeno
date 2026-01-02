"use client";

import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { galleryStore } from "@/stores/galleryStore";
import { AnimatePresence, motion, Variants } from "framer-motion";
import {
  Calendar,
  Download,
  ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Maximize2,
  Palette,
  Scissors,
  Sparkles,
  X,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

// Consts
import { PATTERN_OPTIONS, PRODUCT_TYPES, SEWING_OPTIONS } from "../../const";

// --- VARIANTS ---
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 50, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 15, mass: 1 },
  },
};
const cardHoverVariants: Variants = {
  hover: {
    y: -8,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

const GalleryPage = observer(() => {
  const { session, isLoading: isAuthLoading } = authStore;
  const { images, isLoading: isGalleryLoading, fetchUserImages } = galleryStore;

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.id && curtainStore.tokens === 0) {
      curtainStore.fetchUserTokens();
    }
    if (session?.user?.id && images.length === 0) {
      fetchUserImages();
    }
  }, [session]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedImage(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  // --- HELPER: Value -> Label Çevirici ---
  const getLabelByValue = (list: any[], value: string | undefined | null) => {
    if (!value) return "-";
    const found = list.find(
      (item) => item.value === value || item.id === value
    );
    return found ? found.label : value; // Bulamazsa raw value göster
  };

  // --- DOWNLOAD HELPER ---
  const convertToDownloadLink = (url: string): string => {
    try {
      const idRegex =
        /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([-a-zA-Z0-9_]+)/;
      const match = url.match(idRegex);
      if (match && match[1]) {
        return `https://drive.google.com/uc?export=download&id=${match[1]}`;
      }
      return url;
    } catch (e) {
      return url;
    }
  };

  const handleDownload = (url: string, filename: string) => {
    const downloadUrl = convertToDownloadLink(url);
    const isGoogleDrive = downloadUrl.includes(
      "drive.google.com/uc?export=download"
    );
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.target = isGoogleDrive ? "_self" : "_blank";
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isAuthLoading || (isGalleryLoading && images.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-brand" size={40} />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen font-sans bg-gray-50 pb-20 text-main">
        <main className="mx-auto w-full max-w-7xl px-4 py-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4"
          >
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
                Tasarım Geçmişiniz
              </h1>
              <p className="text-gray-500 mt-2 text-lg">
                Önceden oluşturduğunuz perde tasarımlarını görüntüleyin.
              </p>
            </div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/image-generation"
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold shadow-lg shadow-teal-900/20 transition-all bg-brand hover:bg-brand/90"
              >
                <Sparkles size={20} /> Yeni Tasarım
              </Link>
            </motion.div>
          </motion.div>

          {/* Empty State */}
          {!isGalleryLoading && images.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-[2rem] border border-dashed border-gray-300 shadow-sm"
            >
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <ImageIcon size={48} className="text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Henüz tasarım yok
              </h3>
              <p className="text-gray-500 max-w-md mx-auto text-lg leading-relaxed">
                Burada listelenmesi için bir oda fotoğrafı yükleyin ve tasarım
                oluşturmaya başlayın.
              </p>
              <Link
                href="/image-generation"
                className="mt-8 font-bold text-lg hover:underline flex items-center gap-2 text-brand"
              >
                Oluşturucuya Git &rarr;
              </Link>
            </motion.div>
          )}

          {/* Gallery Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {images.map((item) => {
              // --- MULTI-LAYER LOGIC ---
              // Artık item.layers array'imiz var.
              const layers = item.layers || [];
              const layerCount = layers.length;

              // Ana başlık için katman isimlerini birleştir (Örn: "Tül Perde + Fon Perde")
              const productTitle = layers
                .map((l) => getLabelByValue(PRODUCT_TYPES, l.productValue))
                .join(" + ");

              return (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  whileHover="hover"
                  className="group bg-white rounded-3xl overflow-hidden border border-borderLine shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col"
                >
                  <motion.div
                    variants={cardHoverVariants}
                    className="flex flex-col h-full"
                  >
                    {/* Image Container */}
                    <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                      <Image
                        src={item.generated_image_url || "/placeholder.png"}
                        alt="Tasarım"
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />

                      {/* Actions Overlay */}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-3 backdrop-blur-[3px]">
                        {/* 1. MAXIMIZE */}
                        <div className="relative group/btn">
                          <Tooltip text="Büyüt" />
                          <motion.button
                            whileHover={{ scale: 1.15, rotate: 5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() =>
                              setSelectedImage(item.generated_image_url)
                            }
                            className="p-3 bg-white/90 backdrop-blur rounded-full text-gray-700 hover:text-brand shadow-xl transition-colors cursor-pointer"
                          >
                            <Maximize2 size={20} />
                          </motion.button>
                        </div>

                        {/* 2. DOWNLOAD */}
                        <div className="relative group/btn">
                          <Tooltip text="İndir" />
                          <motion.button
                            whileHover={{ scale: 1.15, rotate: -5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(
                                item.generated_image_url,
                                `perdeno-${item.id}.png`
                              );
                            }}
                            className="p-3 bg-white/90 backdrop-blur rounded-full text-gray-700 hover:text-brand shadow-xl transition-colors cursor-pointer"
                          >
                            <Download size={20} />
                          </motion.button>
                        </div>

                        {/* 3. FIND STORE */}
                        <div className="relative group/btn">
                          <Tooltip text="Mağaza Bul" />
                          <Link href="/retailers" passHref>
                            <motion.div
                              whileHover={{ scale: 1.15, rotate: 0 }}
                              whileTap={{ scale: 0.9 }}
                              className="p-3 bg-brand backdrop-blur rounded-full text-white shadow-xl hover:bg-brand/90 transition-colors cursor-pointer flex items-center justify-center border-2 border-white/20"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MapPin size={20} />
                            </motion.div>
                          </Link>
                        </div>
                      </div>

                      {/* Date Badge */}
                      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                        <Calendar size={12} />
                        {new Date(item.created_at).toLocaleDateString("tr-TR")}
                      </div>
                    </div>

                    {/* INFO SECTION */}
                    <div className="p-5 flex flex-col flex-1 gap-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 pr-2">
                          <h4
                            className="font-bold text-gray-900 text-lg leading-tight line-clamp-2"
                            title={productTitle}
                          >
                            {productTitle || "Bilinmeyen Ürün"}
                          </h4>
                          <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                            {layerCount} Katmanlı Tasarım
                          </span>
                        </div>

                        {/* Multi Color Indicator */}
                        <div className="flex -space-x-2 shrink-0">
                          {layers.map((l, idx) => (
                            <div
                              key={idx}
                              className="w-8 h-8 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: l.colorHex || "#ccc" }}
                              title={`Katman ${idx + 1}: ${l.colorHex}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="w-full h-[1px] bg-gray-100 my-1"></div>

                      {/* Layer Details List */}
                      <div className="flex flex-col gap-2">
                        {layers.map((l, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 text-xs bg-gray-50 p-2 rounded-lg border border-gray-100"
                          >
                            <div
                              className="w-1.5 h-full min-h-[20px] rounded-full"
                              style={{ backgroundColor: l.colorHex }}
                            ></div>
                            <div className="flex flex-col w-full overflow-hidden">
                              <span className="font-bold text-gray-700 truncate">
                                {getLabelByValue(PRODUCT_TYPES, l.productValue)}
                              </span>
                              <div className="flex items-center gap-2 text-[10px] text-gray-500 truncate">
                                {l.sewingValue && (
                                  <span className="flex items-center gap-0.5">
                                    <Scissors size={10} />{" "}
                                    {getLabelByValue(
                                      SEWING_OPTIONS,
                                      l.sewingValue
                                    )}
                                  </span>
                                )}
                                {l.patternValue && (
                                  <span className="flex items-center gap-0.5">
                                    <Palette size={10} />{" "}
                                    {getLabelByValue(
                                      PATTERN_OPTIONS,
                                      l.patternValue
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-auto pt-2 flex justify-between items-center text-[10px] text-gray-400">
                        <span className="font-mono">
                          ID: {item.id.slice(0, 8)}
                        </span>
                        <div className="flex items-center gap-1">
                          <Layers size={12} /> V2.0 (Multi)
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </main>
      </div>

      {/* --- LIGHTBOX (Aynı kaldı) --- */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 md:p-8"
            onClick={() => setSelectedImage(null)}
          >
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ rotate: 90 }}
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 md:top-8 md:right-8 text-white/70 hover:text-white bg-white/10 p-2 rounded-full backdrop-blur-md z-50"
            >
              <X size={32} />
            </motion.button>

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full h-full max-w-6xl max-h-[90vh] rounded-xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={selectedImage}
                alt="Full Size Design"
                fill
                className="object-contain"
                quality={100}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});

// --- TOOLTIP COMPONENT ---
const Tooltip = ({ text }: { text: string }) => (
  <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-200 pointer-events-none z-20">
    <div className="bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg whitespace-nowrap relative">
      {text}
      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
    </div>
  </div>
);

export default GalleryPage;
