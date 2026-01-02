"use client";

import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  CheckCircle2,
  Download,
  Layers,
  Loader2,
  Palette,
  Sparkles,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useSearchParams } from "next/navigation";
import {
  COLOR_OPTIONS,
  PATTERN_OPTIONS,
  PRODUCT_TYPES,
  SEWING_OPTIONS,
} from "../../const";

const GeneratorPage = observer(() => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { session } = authStore;

  // --- STATE ---
  const searchParams = useSearchParams(); // EKLENDİ: URL parametrelerini oku

  // --- STATE ---
  const [selectedProduct, setSelectedProduct] = useState(PRODUCT_TYPES[0]);
  const [selectedSewing, setSelectedSewing] = useState(SEWING_OPTIONS[0]);
  const [selectedPattern, setSelectedPattern] = useState(PATTERN_OPTIONS[0]);
  const [customColor, setCustomColor] = useState(COLOR_OPTIONS[1].hex);
  const [showColorPicker, setShowColorPicker] = useState(false);

  // --- YENİ EFFECT: URL'den gelen veriyi işle ---
  // --- YENİ EFFECT: URL'den gelen veriyi işle ---
  useEffect(() => {
    // URL'deki parametreleri al
    const pId = searchParams.get("product");
    const sId = searchParams.get("sewing");
    const patId = searchParams.get("pattern");
    const clr = searchParams.get("color");

    let hasChanges = false; // Değişiklik yapıldı mı kontrolü

    // Eşleşen ürün varsa state'i güncelle
    if (pId) {
      const found = PRODUCT_TYPES.find((item) => item.id === pId);
      if (found) {
        setSelectedProduct(found);
        hasChanges = true;
      }
    }

    if (sId) {
      const found = SEWING_OPTIONS.find((item) => item.id === sId);
      if (found) {
        setSelectedSewing(found);
        hasChanges = true;
      }
    }

    if (patId) {
      const found = PATTERN_OPTIONS.find((item) => item.id === patId);
      if (found) {
        setSelectedPattern(found);
        hasChanges = true;
      }
    }

    if (clr) {
      // Hex kodu valid mi diye basit bir kontrol
      let validColor = clr;
      if (!clr.startsWith("#")) {
        validColor = `#${clr}`;
      }
      setCustomColor(validColor);
      hasChanges = true;
    }

    // Eğer URL'den en az bir ayar çekildiyse bildirim göster
    if (hasChanges) {
      // Çakışmayı önlemek için minik bir gecikme iyidir
      setTimeout(() => {
        toast.info("✨ Seçtiğiniz ürünün ayarları otomatik yüklendi!");
      }, 500);
    }
  }, [searchParams]);

  // --- EFFECTS ---
  useEffect(() => {
    if (session?.user?.id && curtainStore.tokens === 0) {
      curtainStore.fetchUserTokens();
    }
  }, [session, curtainStore.tokens]);

  useEffect(() => {
    // Frontend'deki prompt oluşturma mantığı
    // Prompt yapay zeka için olduğu için İngilizce kalması daha sağlıklıdır.
    const generatedPrompt = `
        Product Style: ${selectedProduct.value} featuring ${selectedSewing.value} sewing style.
        Fabric Color: ${customColor} (Ensure this specific hue is dominant).
        Fabric Pattern: ${selectedPattern.value} texture.
        Atmosphere: Luxury interior, natural lighting, highly detailed fabric folds, 8k architectural visualization.
      `;
    curtainStore.setPrompt(generatedPrompt.trim().replace(/\s+/g, " "));
  }, [selectedProduct, selectedSewing, customColor, selectedPattern]);

  // --- HANDLERS ---
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) curtainStore.setFile(file);
  };

  const handleClearImage = () => {
    curtainStore.clearImages();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!curtainStore.previewImage) {
      toast.warn("Lütfen önce bir oda fotoğrafı yükleyin.");
      return;
    }
    try {
      await curtainStore.generateCurtain();
      toast.success("Tasarım başarıyla oluşturuldu!");
    } catch (err: any) {
      toast.error(err.message || "Bir şeyler ters gitti.");
    }
  };

  // --- GOOGLE DRIVE UYUMLU DOWNLOAD HANDLE ---
  const handleDownload = () => {
    if (!curtainStore.resultImage) return;

    const originalUrl = curtainStore.resultImage;
    let finalUrl = originalUrl;
    let target = "_blank";

    // 1. Google Drive Link Kontrolü ve Dönüştürme
    const driveRegex =
      /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([-a-zA-Z0-9_]+)/;
    const match = originalUrl.match(driveRegex);

    if (match && match[1]) {
      // Drive ise "Export=Download" formatına çevir ve sayfada kal (_self)
      finalUrl = `https://drive.google.com/uc?export=download&id=${match[1]}`;
      target = "_self";
    }

    // 2. Link oluştur ve tıkla
    try {
      const link = document.createElement("a");
      link.href = finalUrl;
      link.download = `perdeno-tasarim-${Date.now()}.png`; // İsimlendirme TR yapıldı
      link.target = target;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download trigger failed:", error);
      // Fallback
      window.open(originalUrl, "_blank");
    }
  };

  return (
    <div className="min-h-screen font-sans bg-gray-50/50 pb-20 text-main">
      <main className="mx-auto w-full max-w-[1400px] px-4 py-8 lg:py-12">
        <HeaderSection />

        {/* MAIN LAYOUT */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* --- LEFT COLUMN: CONFIGURATION --- */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-4 flex flex-col gap-6"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-borderLine p-6">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Layers className="text-brand" size={24} /> Konfigürasyon
              </h2>

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* 1. Product Type */}
                <div className="space-y-3">
                  <SectionLabel text="Ürün Tipi" />
                  <div className="grid grid-cols-2 gap-2">
                    {PRODUCT_TYPES.map((item) => (
                      <SelectionCard
                        key={item.id}
                        item={item}
                        isSelected={selectedProduct.id === item.id}
                        onClick={() => setSelectedProduct(item)}
                      />
                    ))}
                  </div>
                </div>

                {/* 2. Sewing Style */}
                <div className="space-y-3">
                  <SectionLabel text="Dikiş Stili" />
                  <div className="grid grid-cols-2 gap-2">
                    {SEWING_OPTIONS.map((item) => (
                      <SelectionCard
                        key={item.id}
                        item={item}
                        isSelected={selectedSewing.id === item.id}
                        onClick={() => setSelectedSewing(item)}
                      />
                    ))}
                  </div>
                </div>

                {/* 3. Infinite Color Picker */}
                <div className="space-y-3">
                  <SectionLabel text="Perde Rengi" />
                  <div className="p-1 rounded-xl border border-borderLine bg-gray-50">
                    <div
                      className="flex items-center gap-3 p-2 cursor-pointer"
                      onClick={() => setShowColorPicker(!showColorPicker)}
                    >
                      <div
                        className="w-10 h-10 rounded-full border-2 border-white shadow-md transition-transform hover:scale-105"
                        style={{ backgroundColor: customColor }}
                      />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 font-medium">
                          Seçilen Renk
                        </p>
                        <p className="text-sm font-bold font-mono text-gray-700 uppercase">
                          {customColor}
                        </p>
                      </div>
                      <div
                        className={`bg-white p-2 rounded-lg border shadow-sm transition-colors ${
                          showColorPicker
                            ? "text-brand border-brand"
                            : "text-gray-500"
                        }`}
                      >
                        <Palette size={18} />
                      </div>
                    </div>

                    <AnimatePresence>
                      {showColorPicker && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 border-t mt-2 flex flex-col items-center gap-4 bg-white rounded-b-lg">
                            <HexColorPicker
                              color={customColor}
                              onChange={setCustomColor}
                              style={{ width: "100%", height: "160px" }}
                            />

                            <div className="w-full">
                              <p className="text-xs font-bold text-gray-400 mb-2 uppercase">
                                Hızlı Seçimler
                              </p>
                              <div className="flex gap-2 flex-wrap">
                                {COLOR_OPTIONS.map((c) => (
                                  <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => setCustomColor(c.hex)}
                                    title={c.label}
                                    className={`w-8 h-8 rounded-full shadow-sm hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 border ${
                                      customColor === c.hex
                                        ? "ring-2 ring-brand ring-offset-2 scale-110"
                                        : "border-gray-200"
                                    }`}
                                    style={{ backgroundColor: c.hex }}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* 4. Pattern */}
                <div className="space-y-3">
                  <SectionLabel text="Desen / Doku" />
                  <div className="grid grid-cols-2 gap-2">
                    {PATTERN_OPTIONS.map((item) => (
                      <SelectionCard
                        key={item.id}
                        item={item}
                        isSelected={selectedPattern.id === item.id}
                        onClick={() => setSelectedPattern(item)}
                        description={item.desc}
                      />
                    ))}
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={curtainStore.isLoading}
                  className="w-full h-14 rounded-xl text-white font-bold text-lg shadow-xl shadow-brand/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed bg-brand hover:bg-brand/90"
                >
                  {curtainStore.isLoading ? (
                    <>
                      <Loader2 className="animate-spin" /> Tasarlanıyor...
                    </>
                  ) : (
                    <>
                      <Wand2 /> Tasarımı Oluştur
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>

          {/* --- RIGHT COLUMN: VISUAL FLOW --- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-8 flex flex-col gap-6 sticky top-8 h-fit"
          >
            {/* 1. INPUT AREA */}
            <div className="bg-white rounded-3xl p-2 shadow-lg border border-gray-100">
              <div className="bg-slate-50 rounded-2xl p-6 border-2 border-dashed border-gray-200 relative group transition-all hover:border-brand/30">
                <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-gray-500 shadow-sm border border-gray-100">
                  ORİJİNAL ODA
                </div>

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />

                {!curtainStore.previewImage ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer flex flex-col items-center justify-center py-8 text-center"
                  >
                    <div className="w-14 h-14 rounded-full bg-blue-50 text-brand mb-3 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <UploadCloud size={28} />
                    </div>
                    <h3 className="text-base font-bold text-gray-700">
                      Yüklemek için Tıklayın
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      JPG, PNG Desteklenir (Maks 10MB)
                    </p>
                  </div>
                ) : (
                  <div className="relative w-full h-[250px] lg:h-[300px] rounded-xl overflow-hidden shadow-inner">
                    <Image
                      src={curtainStore.previewImage}
                      alt="Orijinal"
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleClearImage}
                      className="absolute top-3 right-3 p-2 bg-white/90 rounded-full text-red-500 hover:bg-red-50 hover:text-red-600 shadow-md transition-all z-20"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-center -my-4 z-10 relative">
              <div className="bg-white p-2 rounded-full shadow-md border border-gray-100 text-gray-400">
                <ArrowDown
                  size={20}
                  className={
                    curtainStore.isLoading ? "animate-bounce text-brand" : ""
                  }
                />
              </div>
            </div>

            {/* 2. OUTPUT AREA */}
            <div className="bg-white rounded-3xl p-2 shadow-2xl border border-gray-100 min-h-[450px] relative">
              <div className="absolute top-6 left-6 z-10 bg-brand text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg shadow-brand/20 flex items-center gap-1">
                <Sparkles size={12} /> PerdenoAI İLE ÜRETİLDİ
              </div>

              <div className="w-full h-[500px] bg-gray-900 rounded-2xl overflow-hidden relative flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {!curtainStore.resultImage && !curtainStore.isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center p-8 max-w-md"
                    >
                      <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-600">
                        <Wand2 size={32} />
                      </div>
                      <h3 className="text-white text-lg font-bold mb-2">
                        Tasarıma Hazır
                      </h3>
                      <p className="text-sm text-gray-400">
                        Yukarıdan bir fotoğraf yükleyin, soldan ayarları yapın.
                      </p>
                    </motion.div>
                  )}

                  {curtainStore.isLoading && (
                    <motion.div
                      key="loader"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <Loader2 className="w-12 h-12 text-brand animate-spin" />
                      <p className="text-white font-medium animate-pulse">
                        Dokular işleniyor...
                      </p>
                    </motion.div>
                  )}

                  {curtainStore.resultImage && !curtainStore.isLoading && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative w-full h-full group"
                    >
                      <Image
                        src={curtainStore.resultImage}
                        alt="Oluşturulan Sonuç"
                        fill
                        className="object-cover"
                      />

                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-end justify-between p-6 opacity-0 group-hover:opacity-100">
                        <div className="bg-white/95 backdrop-blur rounded-xl p-3 text-xs shadow-xl">
                          <p className="font-bold text-gray-800">
                            {selectedProduct.label}
                          </p>
                          <p className="text-gray-500">
                            {customColor} • {selectedPattern.label}
                          </p>
                        </div>

                        <button
                          onClick={handleDownload}
                          className="bg-brand hover:bg-brand/90 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
                        >
                          <Download size={16} /> İndir
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
});

// --- SUB COMPONENTS ---

const HeaderSection = () => (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    className="text-center mb-10"
  >
    <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold border border-borderLine bg-brand/5 text-brand mb-4">
      <Sparkles size={12} className="mr-1.5" /> PerdenoAI İÇ MİMAR
    </span>
    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-main mb-3">
      Yeni Perdelerinizi{" "}
      <span className="text-brand decoration-4 decoration-brand/20 underline-offset-4">
        Görselleştirin
      </span>
    </h1>
  </motion.div>
);

const SectionLabel = ({ text }: { text: string }) => (
  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 pl-1">
    {text}
  </h4>
);

const SelectionCard = ({ item, isSelected, onClick, description }: any) => (
  <div
    onClick={onClick}
    className={`cursor-pointer p-3 rounded-xl border transition-all duration-200 relative overflow-hidden ${
      isSelected
        ? "bg-brand/5 border-brand ring-1 ring-brand shadow-sm"
        : "bg-white border-borderLine hover:border-brand/40 hover:shadow-sm"
    }`}
  >
    <div className="flex flex-col h-full justify-between gap-1">
      <span
        className={`text-sm font-bold ${
          isSelected ? "text-brand" : "text-gray-700"
        }`}
      >
        {item.label}
      </span>
      {description && (
        <span className="text-[10px] text-gray-400 leading-tight">
          {description}
        </span>
      )}
    </div>
    {isSelected && (
      <div className="absolute top-2 right-2 text-brand">
        <CheckCircle2 size={14} />
      </div>
    )}
  </div>
);

export default GeneratorPage;
