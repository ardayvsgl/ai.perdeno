"use client";

import { motion, Variants } from "framer-motion";
import {
  Calendar,
  Download,
  ImageIcon,
  Layers,
  Loader2,
  Maximize2,
  Palette,
  Scissors,
  Sparkles,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

// Stores
import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { galleryStore } from "@/stores/galleryStore";

// Consts (Türkçe etiketleri bulmak için import ediyoruz)
import {
  COLOR_OPTIONS,
  PATTERN_OPTIONS,
  PRODUCT_TYPES,
  SEWING_OPTIONS,
} from "../../const";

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

  useEffect(() => {
    if (session?.user?.id && curtainStore.tokens === 0) {
      curtainStore.fetchUserTokens();
    }
    if (session?.user?.id && images.length === 0) {
      fetchUserImages();
    }
  }, [session]);

  // --- HELPER: Prompt Ayrıştırıcı ---
  const parsePrompt = (prompt: string) => {
    // Regex ile verileri çekiyoruz
    // Örnek: "Product Style: thick blackout drapes featuring..."
    const productMatch = prompt.match(/Product Style: (.*?) featuring/);
    const sewingMatch = prompt.match(/featuring (.*?) sewing style/);
    const colorMatch = prompt.match(/Fabric Color: (.*?) \(Ensure/);
    const patternMatch = prompt.match(/Fabric Pattern: (.*?) texture/);

    const rawProduct = productMatch ? productMatch[1] : "";
    const rawSewing = sewingMatch ? sewingMatch[1] : "";
    const rawColor = colorMatch ? colorMatch[1] : "#000000";
    const rawPattern = patternMatch ? patternMatch[1] : "";

    return {
      product: getLabelByValue(PRODUCT_TYPES, rawProduct) || rawProduct,
      sewing: getLabelByValue(SEWING_OPTIONS, rawSewing) || rawSewing,
      colorHex: rawColor,
      colorName: getColorNameByHex(rawColor), // Hex'ten renk adını bulmaya çalışır
      pattern: getLabelByValue(PATTERN_OPTIONS, rawPattern) || rawPattern,
    };
  };

  // Listeden value'ya göre Label (Türkçe isim) bulma
  const getLabelByValue = (list: any[], value: string) => {
    const found = list.find((item) => item.value === value);
    return found ? found.label : null;
  };

  // Hex kodundan renk ismini bulma (Opsiyonel)
  const getColorNameByHex = (hex: string) => {
    const found = COLOR_OPTIONS.find(
      (c) => c.hex.toLowerCase() === hex.toLowerCase()
    );
    return found ? found.label : hex;
  };

  // --- GOOGLE DRIVE HELPER ---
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
              href="/generator"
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
              href="/generator"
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
            // Prompt verisini ayrıştırıyoruz
            const details = parsePrompt(item.prompt);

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
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-4 backdrop-blur-[3px]">
                      <motion.button
                        whileHover={{ scale: 1.15, rotate: 5 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() =>
                          window.open(item.generated_image_url, "_blank")
                        }
                        className="p-3.5 bg-white/90 backdrop-blur rounded-full text-gray-800 hover:text-teal-700 shadow-xl transition-colors cursor-pointer"
                        title="Tam Boyut Görüntüle"
                      >
                        <Maximize2 size={22} />
                      </motion.button>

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
                        className="p-3.5 bg-white/90 backdrop-blur rounded-full text-gray-800 hover:text-teal-700 shadow-xl transition-colors cursor-pointer"
                        title="Dosyayı İndir"
                      >
                        <Download size={22} />
                      </motion.button>
                    </div>

                    {/* Date Badge */}
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                      <Calendar size={12} />
                      {new Date(item.created_at).toLocaleDateString("tr-TR")}
                    </div>
                  </div>

                  {/* INFO SECTION (YENİLENMİŞ FORMATLI ALAN) */}
                  <div className="p-5 flex flex-col flex-1 gap-3">
                    {/* Ürün & Renk Başlığı */}
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-gray-900 text-lg leading-tight">
                          {details.product}
                        </h4>
                        <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                          {details.colorName}
                        </span>
                      </div>
                      {/* Renk Yuvarlağı */}
                      <div
                        className="w-8 h-8 rounded-full border border-gray-200 shadow-sm shrink-0"
                        style={{ backgroundColor: details.colorHex }}
                        title={details.colorHex}
                      />
                    </div>

                    <div className="w-full h-[1px] bg-gray-100 my-1"></div>

                    {/* Özellik Etiketleri */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-2 text-gray-600 bg-gray-50 p-2 rounded-lg border border-gray-100">
                        <Scissors size={14} className="text-brand shrink-0" />
                        <span className="truncate" title={details.sewing}>
                          {details.sewing}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 bg-gray-50 p-2 rounded-lg border border-gray-100">
                        <Palette size={14} className="text-brand shrink-0" />
                        <span className="truncate" title={details.pattern}>
                          {details.pattern}
                        </span>
                      </div>
                    </div>

                    {/* ID Footer */}
                    <div className="mt-auto pt-2 flex justify-between items-center text-[10px] text-gray-400">
                      <span className="font-mono">
                        ID: {item.id.slice(0, 8)}
                      </span>
                      <div className="flex items-center gap-1">
                        <Layers size={12} /> V1.0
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
  );
});

export default GalleryPage;
