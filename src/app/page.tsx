"use client";

import { Topbar } from "@/components/Topbar";
import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ImageIcon,
  Layers,
  Loader2,
  Palette,
  Scissors,
  Sparkles,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const ACCENT_COLOR = "#005F56";
const TEXT_COLOR = "#1A1A1A";
const SUBTLE_COLOR = "#5A5A5A";
const BORDER_COLOR = "#E5E5E5";

// --- 1. PRODUCT TYPES ---
const PRODUCT_TYPES = [
  {
    id: "tul",
    label: "Sheer Curtain",
    value: "sheer tulle curtains",
    desc: "Light and elegant",
  },
  {
    id: "fon",
    label: "Blackout Curtain",
    value: "thick blackout drapes",
    desc: "Full coverage & stylish",
  },
  {
    id: "stor",
    label: "Roller Blind",
    value: "roller blinds",
    desc: "Modern and practical",
  },
  {
    id: "zebra",
    label: "Zebra Blind",
    value: "zebra blinds",
    desc: "Striped mechanism",
  },
  {
    id: "katlamali",
    label: "Roman Shade",
    value: "roman shades",
    desc: "Classic folding model",
  },
  {
    id: "jaluzi",
    label: "Venetian Blind",
    value: "venetian blinds",
    desc: "Wood or metal slats",
  },
];

// --- 2. SEWING / HEADING STYLES ---
const SEWING_OPTIONS = [
  {
    id: "s_pile",
    label: "S-Fold (Wave)",
    value: "wave fold style",
    desc: "Modern wavy look",
  },
  {
    id: "normal",
    label: "Pinch Pleat",
    value: "pinch pleat style",
    desc: "Classic pleated stitching",
  },
  {
    id: "amerikan",
    label: "American Pleat",
    value: "american pleat style",
    desc: "Double or triple fold",
  },
  {
    id: "kusgozu",
    label: "Grommet (Rustic)",
    value: "grommet top with rustic rod",
    desc: "Ring model for rods",
  },
];

// --- 3. COLOR OPTIONS ---
const COLOR_OPTIONS = [
  { id: "white", label: "White", value: "white", hex: "#FFFFFF" },
  { id: "beige", label: "Beige", value: "beige", hex: "#F5F5DC" },
  { id: "grey", label: "Grey", value: "light grey", hex: "#D3D3D3" },
  {
    id: "anthracite",
    label: "Anthracite",
    value: "dark anthracite",
    hex: "#36454F",
  },
  { id: "navy", label: "Navy Blue", value: "navy blue", hex: "#000080" },
  { id: "green", label: "Emerald", value: "emerald green", hex: "#50C878" },
  { id: "brown", label: "Brown", value: "brown", hex: "#8B4513" },
  { id: "black", label: "Black", value: "black", hex: "#000000" },
];

// --- 4. PATTERN OPTIONS ---
const PATTERN_OPTIONS = [
  {
    id: "duz",
    label: "Solid / Plain",
    value: "solid color, no pattern",
    desc: "No pattern, clean look",
  },
  {
    id: "geometrik",
    label: "Geometric",
    value: "modern geometric pattern",
    desc: "Modern lines & shapes",
  },
  {
    id: "raporlu",
    label: "Repeating Pattern",
    value: "seamless repeating intricate pattern",
    desc: "Regular repeating motifs",
  },
  {
    id: "damask",
    label: "Damask",
    value: "classic damask pattern",
    desc: "Classic embroidered motifs",
  },
];

const GeneratorPage = observer(() => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { session } = authStore;

  // Selection States
  const [selectedProduct, setSelectedProduct] = useState(PRODUCT_TYPES[0]);
  const [selectedSewing, setSelectedSewing] = useState(SEWING_OPTIONS[0]);
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[1]); // Default Beige
  const [selectedPattern, setSelectedPattern] = useState(PATTERN_OPTIONS[0]);

  // Token Check
  useEffect(() => {
    if (session?.user?.id) {
      curtainStore.fetchUserTokens(session.user.id);
    }
  }, [session]);

  // Prompt Update: Combine 4 selected features
  useEffect(() => {
    // Example: "sheer tulle curtains, wave fold style, beige color, solid color no pattern..."
    const combinedPrompt = `${selectedProduct.value}, ${selectedSewing.value}, ${selectedColor.value} color, ${selectedPattern.value}, photorealistic interior design, 8k resolution, cinematic lighting`;
    curtainStore.setPrompt(combinedPrompt);
  }, [selectedProduct, selectedSewing, selectedColor, selectedPattern]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) curtainStore.setFile(file);
  };

  const handleClearImage = () => {
    curtainStore.clearImages();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    curtainStore.generateCurtain();
  };

  const handleDownload = () => {
    if (curtainStore.resultImage) {
      const link = document.createElement("a");
      link.href = curtainStore.resultImage;
      link.download = `perdeno-ai-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div
      className="min-h-screen font-sans bg-white pb-20"
      style={{ color: TEXT_COLOR }}
    >
      <Topbar />

      {/* --- NOTIFICATION --- */}
      <AnimatePresence>
        {(curtainStore.error || curtainStore.successMessage) && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: 50 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20, x: 20 }}
            onAnimationComplete={() =>
              setTimeout(() => curtainStore.dismissNotification(), 4000)
            }
            className="fixed bottom-6 right-6 z-[100] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border bg-white max-w-sm w-full"
            style={{
              borderColor: curtainStore.successMessage ? "#22c55e" : "#ef4444",
            }}
          >
            {curtainStore.successMessage ? (
              <CheckCircle2 className="text-green-600 shrink-0" />
            ) : (
              <AlertCircle className="text-red-600 shrink-0" />
            )}
            <div>
              <h4 className="font-bold text-sm">
                {curtainStore.successMessage ? "Success" : "Error"}
              </h4>
              <p className="text-xs text-gray-600">
                {curtainStore.successMessage || curtainStore.error}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto w-full max-w-7xl px-4 py-12 lg:py-20">
        {/* HEADER */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0, y: 24 },
            show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
          }}
          className="text-center mb-12 space-y-4"
        >
          <span
            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium"
            style={{
              border: `1px solid ${BORDER_COLOR}`,
              backgroundColor: `${ACCENT_COLOR}08`,
              color: ACCENT_COLOR,
            }}
          >
            <Wand2 size={12} className="mr-1.5" /> AI Powered Design
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Design Your{" "}
            <span style={{ color: ACCENT_COLOR }}>Dream Curtains</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-500">
            Upload a photo of your room, select product features, and see the
            result in seconds.
          </p>
        </motion.div>

        {/* MAIN GRID */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* LEFT: FORM SECTIONS */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 flex flex-col gap-8"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* 1. UPLOAD */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold"
                    style={{ backgroundColor: ACCENT_COLOR }}
                  >
                    1
                  </span>
                  Upload Room Photo
                </label>
                <div className="relative group">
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
                      className="w-full aspect-video rounded-3xl border-2 border-dashed bg-slate-50 hover:bg-white transition-all cursor-pointer flex flex-col items-center justify-center text-center p-8 gap-4 hover:border-teal-400/50"
                      style={{ borderColor: BORDER_COLOR }}
                    >
                      <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-400">
                        <UploadCloud size={24} />
                      </div>
                      <p className="font-semibold text-gray-900 text-sm">
                        Select or Drag Photo
                      </p>
                    </div>
                  ) : (
                    <div className="relative w-full aspect-video rounded-3xl overflow-hidden border shadow-sm">
                      <Image
                        src={curtainStore.previewImage}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleClearImage}
                        className="absolute top-3 right-3 p-1.5 bg-white/90 rounded-full hover:bg-red-50 hover:text-red-600 shadow-sm transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. PRODUCT TYPE */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold"
                    style={{ backgroundColor: ACCENT_COLOR }}
                  >
                    2
                  </span>
                  <Layers size={16} /> Product Type
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {PRODUCT_TYPES.map((item) => {
                    const isSelected = selectedProduct.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedProduct(item)}
                        className={`cursor-pointer p-3 rounded-xl border transition-all ${
                          isSelected
                            ? "bg-teal-50 border-teal-500 ring-1 ring-teal-500"
                            : "bg-white border-gray-200 hover:border-teal-200"
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span
                            className={`text-sm font-bold ${
                              isSelected ? "text-teal-800" : "text-gray-700"
                            }`}
                          >
                            {item.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 size={14} className="text-teal-600" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. SEWING STYLE */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold"
                    style={{ backgroundColor: ACCENT_COLOR }}
                  >
                    3
                  </span>
                  <Scissors size={16} /> Sewing Style
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {SEWING_OPTIONS.map((item) => {
                    const isSelected = selectedSewing.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedSewing(item)}
                        className={`cursor-pointer p-3 rounded-xl border transition-all ${
                          isSelected
                            ? "bg-teal-50 border-teal-500 ring-1 ring-teal-500"
                            : "bg-white border-gray-200 hover:border-teal-200"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span
                            className={`text-sm font-bold ${
                              isSelected ? "text-teal-800" : "text-gray-700"
                            }`}
                          >
                            {item.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 size={14} className="text-teal-600" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. COLOR */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold"
                    style={{ backgroundColor: ACCENT_COLOR }}
                  >
                    4
                  </span>
                  <Palette size={16} /> Color
                </label>
                <div className="flex flex-wrap gap-3">
                  {COLOR_OPTIONS.map((color) => {
                    const isSelected = selectedColor.id === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`group relative w-10 h-10 rounded-full border-2 shadow-sm transition-all ${
                          isSelected
                            ? "scale-110 border-teal-600 ring-2 ring-teal-100 ring-offset-2"
                            : "border-gray-200 hover:scale-105"
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.label}
                      >
                        {isSelected && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <CheckCircle2
                              size={16}
                              className={
                                color.id === "white" || color.id === "beige"
                                  ? "text-teal-800"
                                  : "text-white"
                              }
                              strokeWidth={3}
                            />
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <span className="ml-2 text-sm font-medium text-gray-600 self-center">
                    {selectedColor.label}
                  </span>
                </div>
              </div>

              {/* 5. PATTERN */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold"
                    style={{ backgroundColor: ACCENT_COLOR }}
                  >
                    5
                  </span>
                  <Sparkles size={16} /> Pattern
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {PATTERN_OPTIONS.map((item) => {
                    const isSelected = selectedPattern.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedPattern(item)}
                        className={`cursor-pointer p-3 rounded-xl border transition-all ${
                          isSelected
                            ? "bg-teal-50 border-teal-500 ring-1 ring-teal-500"
                            : "bg-white border-gray-200 hover:border-teal-200"
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span
                            className={`text-sm font-bold ${
                              isSelected ? "text-teal-800" : "text-gray-700"
                            }`}
                          >
                            {item.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 size={14} className="text-teal-600" />
                          )}
                        </div>
                        <p className="text-xs text-gray-500">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* GENERATE BUTTON */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={curtainStore.isLoading || !curtainStore.previewImage}
                className="w-full h-14 rounded-xl text-white font-bold text-lg shadow-xl shadow-teal-900/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                style={{ backgroundColor: ACCENT_COLOR }}
              >
                {curtainStore.isLoading ? (
                  <>
                    <Loader2 className="animate-spin" /> Generating...
                  </>
                ) : (
                  <>
                    <Wand2 /> Generate
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* RIGHT: RESULT */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-7"
          >
            <div className="h-full bg-white rounded-3xl p-3 shadow-2xl border border-gray-100 flex flex-col min-h-[600px] relative overflow-hidden">
              <div className="flex-1 rounded-2xl bg-slate-50 border-2 border-dashed border-gray-200 relative overflow-hidden flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {/* State 1: Empty */}
                  {!curtainStore.previewImage &&
                    !curtainStore.isLoading &&
                    !curtainStore.resultImage && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-center p-8 max-w-sm"
                      >
                        <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border flex items-center justify-center mx-auto mb-4">
                          <ImageIcon size={32} className="text-gray-400" />
                        </div>
                        <h3 className="font-bold text-xl text-gray-900 mb-2">
                          Visualization Area
                        </h3>
                        <p className="text-sm text-gray-500">
                          Upload your room photo from the left panel and select
                          your styles. The result will appear here.
                        </p>
                      </motion.div>
                    )}

                  {/* State 2: Loading */}
                  {curtainStore.isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-10 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center text-center p-8"
                    >
                      <div className="relative mb-6">
                        <div className="absolute inset-0 rounded-full animate-ping opacity-20 bg-teal-600"></div>
                        <div className="relative w-16 h-16 bg-white border-2 border-teal-600 rounded-full flex items-center justify-center shadow-lg">
                          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
                        </div>
                      </div>
                      <h4 className="text-lg font-bold text-gray-900">
                        AI is Designing
                      </h4>
                      <p className="mt-2 text-sm text-gray-500 max-w-xs">
                        Applying {selectedProduct.label}, {selectedSewing.label}{" "}
                        style and {selectedColor.label} color...
                      </p>
                    </motion.div>
                  )}

                  {/* State 3: Result */}
                  {curtainStore.resultImage && !curtainStore.isLoading && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative w-full h-full"
                    >
                      <Image
                        src={curtainStore.resultImage}
                        alt="Generated Result"
                        fill
                        className="object-contain"
                      />

                      {/* Download Button */}
                      <div className="absolute top-4 right-4">
                        <button
                          onClick={handleDownload}
                          className="flex items-center h-10 px-4 rounded-xl bg-white/90 hover:bg-white text-gray-900 border shadow-lg gap-2 transition-all font-semibold text-sm cursor-pointer"
                        >
                          <Download size={16} className="text-teal-600" />{" "}
                          Download
                        </button>
                      </div>

                      {/* Info Card */}
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border shadow-lg flex items-start gap-3">
                          <div className="p-2 bg-teal-50 rounded-lg shrink-0">
                            <Sparkles size={18} className="text-teal-600" />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700 mb-0.5">
                              AI GENERATED
                            </p>
                            <p className="text-xs font-medium text-gray-600">
                              {selectedProduct.label} • {selectedSewing.label} •{" "}
                              {selectedColor.label} • {selectedPattern.label}
                            </p>
                          </div>
                        </div>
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

export default GeneratorPage;
