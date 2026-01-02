"use client";

import { motion } from "framer-motion";
import { Flame, ShoppingBag, Star, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { POPULAR_PRODUCTS_DATA } from "../../const/products"; // Yolu kendi yapına göre ayarla

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function PopularPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans text-main">
      <main className="mx-auto w-full max-w-7xl px-4 py-12">
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-brand font-bold mb-2">
              <Flame size={20} className="fill-brand/20" />
              <span className="uppercase tracking-wider text-xs">
                Haftanın Trendleri
              </span>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              En Çok Tercih Edilenler
            </h1>
            <p className="text-gray-500 mt-3 text-lg max-w-2xl">
              Kullanıcılarımızın tasarımlarında en çok kullandığı ve mağazalarda
              en çok satan perde modelleri.
            </p>
          </div>

          {/* Opsiyonel Filtreleme Butonları */}
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-semibold hover:border-brand hover:text-brand transition-colors">
              Tümü
            </button>
            <button className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-semibold hover:border-brand hover:text-brand transition-colors">
              Tül
            </button>
            <button className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm font-semibold hover:border-brand hover:text-brand transition-colors">
              Fon
            </button>
          </div>
        </div>

        {/* --- GRID LIST --- */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {POPULAR_PRODUCTS_DATA.map((product, index) => (
            <motion.div
              key={product.id}
              variants={itemVariants}
              whileHover={{ y: -8 }}
              className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              {/* Image Area */}
              <div className="relative h-64 w-full bg-gray-200 overflow-hidden">
                {/* Ranking Badge */}
                <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-sm font-bold shadow-md flex items-center gap-1">
                  <span className="text-brand">#{index + 1}</span>
                </div>

                {/* Placeholder Image (Eğer resim yoksa gri alan gösterir) */}
                <div className="relative w-full h-full">
                  {/* Buraya product.image gelecek, şimdilik placeholder: */}
                  <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-400">
                    <Image
                      src={
                        product.image
                          ? product.image
                          : `https://placehold.co/600x400/png?text=${product.category}`
                      }
                      alt={product.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>

                {/* Hover Action */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Link
                    href={{
                      pathname: "/image-generation",
                      query: {
                        product: product.config?.productId,
                        sewing: product.config?.sewingId,
                        pattern: product.config?.patternId,
                        color: product.config?.colorHex,
                      },
                    }}
                    className="bg-white text-gray-900 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-brand hover:text-white transition-colors transform translate-y-4 group-hover:translate-y-0 duration-300"
                  >
                    <Wand2 size={18} /> Bu Ürünle Tasarla
                  </Link>
                </div>
              </div>

              {/* Content Area */}
              <div className="p-6 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-brand bg-brand/5 px-2 py-1 rounded-md uppercase tracking-wider">
                    {product.category}
                  </span>
                  <div className="flex items-center gap-1 text-amber-400 text-sm font-bold">
                    <Star size={16} fill="currentColor" />
                    {product.rating}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-brand transition-colors">
                  {product.title}
                </h3>

                <p className="text-gray-500 text-sm line-clamp-2 mb-4">
                  {product.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] bg-gray-50 text-gray-500 px-2 py-1 rounded border border-gray-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Footer: Price & Sales */}
                <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400 font-medium">
                      Ortalama Fiyat
                    </p>
                    <p className="text-lg font-bold text-gray-900">
                      {product.price}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 font-medium flex items-center justify-end gap-1">
                      <ShoppingBag size={12} /> Satış Adedi
                    </p>
                    <p className="text-sm font-bold text-gray-700">
                      {product.sales}+
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* --- BOTTOM CTA --- */}
        <div className="mt-20 bg-gray-900 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Kendi Trendini Yarat
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto mb-8 text-lg">
              Bu popüler ürünleri odanda nasıl duracağını merak mı ediyorsun?
              Yapay zeka ile saniyeler içinde görselleştir.
            </p>
            <Link
              href="/image-generation"
              className="inline-flex items-center gap-2 bg-brand text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-brand/90 transition-all shadow-lg shadow-brand/20 hover:scale-105"
            >
              <TrendingUp size={20} /> Hemen Tasarla
            </Link>
          </div>

          {/* Background Decoration */}
          <div className="absolute top-0 left-0 w-full h-full opacity-30">
            <div className="absolute -top-24 -left-24 w-64 h-64 bg-brand rounded-full blur-[100px]" />
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-600 rounded-full blur-[100px]" />
          </div>
        </div>
      </main>
    </div>
  );
}

// Icon importu eksik olmasın diye buraya ekledim, yukarıya taşıyabilirsin
import { Wand2 } from "lucide-react";
