"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ImageIcon,
  Loader2,
  Sparkles,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import React, { useRef } from "react";

// Store Import
import { curtainStore } from "@/stores/curtainStore";

// --- CONSTANTS ---
const ACCENT = "#005F56";
const TEXT = "#1A1A1A";
const SUBTLE = "#5A5A5A";
const BORDER = "#E5E5E5";
const WHITE = "#FFFFFF";

const PRESET_PROMPTS = [
  {
    id: "luxury",
    label: "Luxury Velvet",
    value:
      "Heavy luxury velvet curtains in deep emerald green, floor-to-ceiling, elegant pleats, gold curtain rod, dramatic lighting.",
  },
  {
    id: "modern",
    label: "Modern Sheer",
    value:
      "Floor-length sheer white voile curtains, minimalist modern style, soft diffused daylight, clean lines, airy atmosphere.",
  },
  {
    id: "scandi",
    label: "Scandi Grey",
    value:
      "Light grey linen textured curtains, scandinavian style, matte finish, cozy and functional, soft natural lighting.",
  },
  {
    id: "boho",
    label: "Boho Chic",
    value:
      "Organic beige cotton curtains, semi-transparent, bohemian chic style, warm sunlight filtering through, rustic wooden details.",
  },
];

const AICurtainPage = observer(() => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Store'dan state'leri okuyoruz (Destructuring yaparken primitive değerleri alabiliriz,
  // ama fonksiyonları direkt store.func şeklinde çağırmak daha güvenlidir veya arrow func kullanmalıyız)
  const {
    isLoading,
    previewImage,
    resultImage,
    prompt,
    error,
    successMessage,
  } = curtainStore;

  // --- HANDLERS ---
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      curtainStore.setFile(file);
    }
  };

  const clearImage = () => {
    curtainStore.clearImages();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    curtainStore.generateCurtain();
  };

  const handleDownload = () => {
    if (resultImage) {
      const link = document.createElement("a");
      link.href = resultImage;
      link.download = `perdeno-ai-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // --- RENDER ---
  return (
    <div
      className="min-h-screen font-sans bg-white selection:bg-[#005F56] selection:text-white"
      style={{ color: TEXT }}
    >
      {/* HEADER */}
      <header
        className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b"
        style={{ borderColor: BORDER }}
      >
        <div className="mx-auto w-full max-w-7xl px-4 h-16 flex items-center justify-center">
          <Link
            href="/"
            className="flex items-center gap-3 group hover:opacity-90 transition-opacity"
          >
            {/* Logo Image */}
            <div className="relative w-10 h-10">
              <Image
                src={"/logo.png"}
                alt="Perdeno Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            {/* Text Logo */}
            <span className="text-xl font-bold tracking-tight text-gray-900">
              Perdeno<span style={{ color: ACCENT }}>AI</span>
            </span>
          </Link>
        </div>
      </header>

      {/* NOTIFICATION (Managed by Store) */}
      <AnimatePresence>
        {(error || successMessage) && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: 50 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20, x: 20 }}
            onAnimationComplete={() => {
              // Auto dismiss logic could be handled in store or useEffect here
              setTimeout(() => curtainStore.dismissNotification(), 4000);
            }}
            className={`fixed bottom-6 right-6 z-[100] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border bg-white max-w-sm w-full`}
            style={{
              borderColor: successMessage ? "#22c55e" : "#ef4444",
            }}
          >
            {successMessage ? (
              <CheckCircle2 className="text-green-600 shrink-0" />
            ) : (
              <AlertCircle className="text-red-600 shrink-0" />
            )}
            <div>
              <h4 className="font-bold text-sm">
                {successMessage ? "Success" : "Error"}
              </h4>
              <p className="text-xs text-gray-600">{successMessage || error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto w-full max-w-7xl px-4 py-12 lg:py-20">
        {/* HERO SECTION */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0, y: 24 },
            show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
          }}
          className="text-center mb-16 space-y-6"
        >
          <span
            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium"
            style={{
              border: `1px solid ${BORDER}`,
              backgroundColor: `${ACCENT}08`,
              color: ACCENT,
            }}
          >
            <Wand2 size={12} className="mr-1.5" />
            AI Powered Interior Design
          </span>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
            Visualize Your <span style={{ color: ACCENT }}>Dream Curtains</span>
          </h1>

          <p className="max-w-2xl mx-auto text-lg" style={{ color: SUBTLE }}>
            Upload a photo of your room, describe the fabric and style you want,
            and let our AI generate a realistic preview in seconds.
          </p>
        </motion.div>

        {/* MAIN GRID */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* LEFT: FORM SECTION */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 flex flex-col gap-6"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* 1. PHOTO UPLOAD FIELD */}
              <div className="space-y-2">
                <label className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs"
                    style={{ backgroundColor: ACCENT }}
                  >
                    1
                  </span>
                  Upload Room Photo
                </label>

                <div className="relative group mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />

                  {!previewImage ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full aspect-video rounded-3xl border-2 border-dashed bg-slate-50 hover:bg-white transition-all cursor-pointer flex flex-col items-center justify-center text-center p-8 gap-4 group-hover:shadow-lg hover:border-gray-400"
                      style={{ borderColor: BORDER }}
                    >
                      <div
                        className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center transition-colors"
                        style={{ color: SUBTLE }}
                      >
                        <UploadCloud size={28} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          Click to upload photo
                        </p>
                        <p className="text-xs mt-1" style={{ color: SUBTLE }}>
                          JPG, PNG (Max 10MB)
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="relative w-full aspect-video rounded-3xl overflow-hidden border shadow-lg"
                      style={{ borderColor: BORDER }}
                    >
                      <Image
                        src={previewImage}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={clearImage}
                        className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur rounded-full hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
                        style={{ color: SUBTLE }}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. PROMPT FIELD */}
              <div className="space-y-2">
                <label className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs"
                    style={{ backgroundColor: ACCENT }}
                  >
                    2
                  </span>
                  Describe Your Style
                </label>

                {/* Preset Chips */}
                <div className="flex flex-wrap gap-2 my-3">
                  {PRESET_PROMPTS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => curtainStore.setPrompt(preset.value)}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all hover:bg-teal-50 hover:border-teal-200"
                      style={{
                        color: ACCENT,
                        borderColor: BORDER,
                        backgroundColor: WHITE,
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Text Area */}
                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={(e) => curtainStore.setPrompt(e.target.value)}
                    placeholder="e.g. Modern grey linen curtains, floor length, letting in soft light..."
                    className="flex min-h-[140px] w-full rounded-2xl border bg-white px-4 py-3 text-base shadow-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                    style={{
                      borderColor: BORDER, // Store'daki hataya göre renklendirme eklenebilir
                      outlineColor: ACCENT,
                    }}
                  />
                  <Sparkles
                    className="absolute bottom-4 right-4 pointer-events-none opacity-20"
                    size={20}
                    color={ACCENT}
                  />
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading || !previewImage}
                className="w-full h-14 rounded-xl text-white font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: ACCENT,
                  boxShadow: `0 8px 25px ${ACCENT}40`,
                }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 />
                    Generate Curtain
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* RIGHT: RESULT SECTION */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-7"
          >
            <div
              className="h-full bg-white rounded-3xl p-2 md:p-3 shadow-xl flex flex-col"
              style={{ border: `1px solid ${BORDER}` }}
            >
              <div
                className="flex-1 rounded-2xl bg-slate-50 border-2 border-dashed relative overflow-hidden min-h-[450px] flex items-center justify-center"
                style={{ borderColor: BORDER }}
              >
                <AnimatePresence mode="wait">
                  {/* IDLE STATE */}
                  {!previewImage && !isLoading && !resultImage && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center p-8 max-w-sm"
                    >
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-white shadow-sm"
                        style={{ border: `1px solid ${BORDER}` }}
                      >
                        <ImageIcon size={30} style={{ color: SUBTLE }} />
                      </div>
                      <h3 className="font-bold text-xl text-gray-900 mb-2">
                        Ready to Visualize
                      </h3>
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: SUBTLE }}
                      >
                        Your generated design will appear here. Start by
                        uploading a photo on the left.
                      </p>
                    </motion.div>
                  )}

                  {/* LOADING STATE */}
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-10 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center text-center p-8"
                    >
                      <div className="relative mb-8">
                        <div
                          className="absolute inset-0 rounded-full animate-ping opacity-20"
                          style={{ backgroundColor: ACCENT }}
                        ></div>
                        <div
                          className="relative w-20 h-20 bg-white border-2 rounded-full flex items-center justify-center shadow-lg"
                          style={{ borderColor: ACCENT }}
                        >
                          <Loader2
                            className="h-10 w-10 animate-spin"
                            style={{ color: ACCENT }}
                          />
                        </div>
                      </div>
                      <h4 className="text-xl font-bold text-gray-900">
                        AI is Designing
                      </h4>
                      <p className="mt-2 text-sm" style={{ color: SUBTLE }}>
                        Sending image data to AI engine...
                      </p>
                    </motion.div>
                  )}

                  {/* RESULT STATE */}
                  {resultImage && !isLoading && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative w-full h-full"
                    >
                      <Image
                        src={resultImage}
                        alt="Generated Result"
                        fill
                        className="object-contain"
                      />

                      {/* Download Button Overlay */}
                      <div className="absolute top-4 right-4">
                        <button
                          onClick={handleDownload}
                          className="flex items-center h-10 px-4 rounded-xl bg-white hover:bg-gray-50 text-black border shadow-lg gap-2 transition-colors font-semibold text-sm"
                          style={{ borderColor: BORDER }}
                        >
                          <Download size={16} style={{ color: ACCENT }} />
                          Download
                        </button>
                      </div>

                      {/* Prompt Overlay */}
                      <div className="absolute bottom-4 left-4 right-4">
                        <div
                          className="bg-white/95 backdrop-blur p-4 rounded-xl border shadow-lg"
                          style={{ borderColor: BORDER }}
                        >
                          <div className="flex items-start gap-3">
                            <Sparkles
                              size={16}
                              className="mt-1 shrink-0"
                              style={{ color: ACCENT }}
                            />
                            <div>
                              <p
                                className="text-[10px] font-bold uppercase tracking-wider mb-1"
                                style={{ color: ACCENT }}
                              >
                                Generated With AI
                              </p>
                              <p className="text-sm font-medium text-gray-700 line-clamp-2">
                                {prompt}
                              </p>
                            </div>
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

      {/* FOOTER */}
      <footer
        className="py-8 mt-12 border-t bg-slate-50"
        style={{ borderColor: BORDER }}
      >
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="text-sm font-medium" style={{ color: SUBTLE }}>
            Powered by Google Gemini & Perdeno AI Engine
          </p>
        </div>
      </footer>
    </div>
  );
});

export default AICurtainPage;
