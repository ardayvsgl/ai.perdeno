"use client";

import { motion, Variants } from "framer-motion";
import {
  Calendar,
  Download,
  ImageIcon,
  Loader2,
  Maximize2,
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

// ... (Variants kısımları aynı kalabilir, kısalık için atlıyorum) ...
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
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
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

  // --- GOOGLE DRIVE FIX ---

  // Google Drive URL'inden ID'yi çeker ve İndirme Linki oluşturur
  const convertToDownloadLink = (url: string): string => {
    try {
      // Google Drive link desenleri:
      // 1. drive.google.com/file/d/ID/view
      // 2. drive.google.com/open?id=ID
      // 3. drive.google.com/uc?id=ID
      const idRegex =
        /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([-a-zA-Z0-9_]+)/;
      const match = url.match(idRegex);

      if (match && match[1]) {
        // Bu format Google'ın "Zorla İndir" formatıdır
        return `https://drive.google.com/uc?export=download&id=${match[1]}`;
      }

      // Eğer Drive değilse orijinal URL'i döndür (Fallback)
      return url;
    } catch (e) {
      return url;
    }
  };

  const handleDownload = (url: string, filename: string) => {
    // 1. Linki dönüştür
    const downloadUrl = convertToDownloadLink(url);
    const isGoogleDrive = downloadUrl.includes(
      "drive.google.com/uc?export=download"
    );

    // 2. Link elementi oluştur
    const link = document.createElement("a");
    link.href = downloadUrl;

    // Eğer Google Drive linki ise, _self kullanarak sayfada kalmasını sağla (Redirect olmaz, indirme başlar)
    // Değilse yeni sekmede aç
    link.target = isGoogleDrive ? "_self" : "_blank";

    // HTML5 download attribute (Cross-origin'de bazen çalışmaz ama eklemek iyidir)
    link.setAttribute("download", filename);

    // 3. Tıkla ve Temizle
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ... (Render kısımları) ...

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
              Önceden oluşturduğunuz perde tasarımlarını görüntüleyin ve
              indirin.
            </p>
          </div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/"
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
              href="/"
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
          {images.map((item) => (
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
                    alt={item.prompt}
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

                {/* Prompt Info */}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-2 h-2 rounded-full ring-2 ring-offset-1 bg-brand"></span>
                      <p className="text-xs font-extrabold uppercase tracking-widest text-brand">
                        Tasarım Komutu
                      </p>
                    </div>
                    <p
                      className="text-sm font-medium text-gray-700 line-clamp-3 leading-relaxed"
                      title={item.prompt}
                    >
                      {item.prompt}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center">
                    <div className="text-[11px] text-gray-400 font-mono bg-gray-100/50 px-3 py-1.5 rounded-md font-semibold tracking-wider uppercase">
                      ID: {item.id.slice(0, 8)}
                    </div>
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
