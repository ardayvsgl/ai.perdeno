"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Download,
  ImageIcon,
  Loader2,
  LogOut,
  Sparkles,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";

// Stores
import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";

// --- CONSTANTS ---
const ACCENT_COLOR = "#005F56";
const TEXT_COLOR = "#1A1A1A";
const SUBTLE_COLOR = "#5A5A5A";
const BORDER_COLOR = "#E5E5E5";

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

const GeneratorPage = observer(() => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sadece STATE'leri (değişkenleri) destructure ediyoruz.
  // Fonksiyonları (Actions) buradan ALMIYORUZ ki 'this' context bozulmasın.
  const {
    isLoading,
    previewImage,
    resultImage,
    prompt,
    error,
    successMessage,
    tokens,
  } = curtainStore;

  // --- HANDLERS ---
  const handleLogout = async () => {
    await authStore.logout();
    router.push("/login");
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // DÜZELTME: Fonksiyonu direkt store üzerinden çağırıyoruz
      curtainStore.setFile(file);
    }
  };

  const handleClearImage = () => {
    // DÜZELTME: Direkt çağrı
    curtainStore.clearImages();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // DÜZELTME: Direkt çağrı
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

  // Loading Screen (Auth Check)
  if (authStore.isLoading) {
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

  if (!authStore.session) return null;

  return (
    <div
      className="min-h-screen font-sans bg-white pb-20"
      style={{ color: TEXT_COLOR }}
    >
      {/* --- HEADER --- */}
      <header
        className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b"
        style={{ borderColor: BORDER_COLOR }}
      >
        <div className="mx-auto w-full max-w-7xl px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-8 h-8">
              <Image
                src="/logo.png"
                alt="Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 hidden sm:block">
              Perdeno<span style={{ color: ACCENT_COLOR }}>AI</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-sm font-bold">
              <Coins size={16} className="fill-amber-500 stroke-amber-700" />
              <span>{tokens} Tokens</span>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-red-600 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* --- NOTIFICATION TOAST --- */}
      <AnimatePresence>
        {(error || successMessage) && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: 50 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20, x: 20 }}
            onAnimationComplete={() =>
              setTimeout(() => curtainStore.dismissNotification(), 4000)
            }
            className="fixed bottom-6 right-6 z-[100] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border bg-white max-w-sm w-full"
            style={{ borderColor: successMessage ? "#22c55e" : "#ef4444" }}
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
        {/* --- HERO SECTION --- */}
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
              border: `1px solid ${BORDER_COLOR}`,
              backgroundColor: `${ACCENT_COLOR}08`,
              color: ACCENT_COLOR,
            }}
          >
            <Wand2 size={12} className="mr-1.5" /> AI Powered Interior Design
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
            Visualize Your{" "}
            <span style={{ color: ACCENT_COLOR }}>Dream Curtains</span>
          </h1>
          <p
            className="max-w-2xl mx-auto text-lg"
            style={{ color: SUBTLE_COLOR }}
          >
            Upload a photo of your room, describe the fabric and style you want,
            and let our AI generate a realistic preview in seconds.
          </p>
        </motion.div>

        {/* --- MAIN GRID --- */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* LEFT COLUMN: FORM */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 flex flex-col gap-6"
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Photo Upload */}
              <div className="space-y-2">
                <label className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs"
                    style={{ backgroundColor: ACCENT_COLOR }}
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
                      style={{ borderColor: BORDER_COLOR }}
                    >
                      <div
                        className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center transition-colors"
                        style={{ color: SUBTLE_COLOR }}
                      >
                        <UploadCloud size={28} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          Click to upload photo
                        </p>
                        <p
                          className="text-xs mt-1"
                          style={{ color: SUBTLE_COLOR }}
                        >
                          JPG, PNG (Max 10MB)
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="relative w-full aspect-video rounded-3xl overflow-hidden border shadow-lg"
                      style={{ borderColor: BORDER_COLOR }}
                    >
                      <Image
                        src={previewImage}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleClearImage}
                        className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur rounded-full hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
                        style={{ color: SUBTLE_COLOR }}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Prompt Input */}
              <div className="space-y-2">
                <label className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <span
                    className="flex items-center justify-center w-6 h-6 rounded-full text-white text-xs"
                    style={{ backgroundColor: ACCENT_COLOR }}
                  >
                    2
                  </span>
                  Describe Your Style
                </label>

                <div className="flex flex-wrap gap-2 my-3">
                  {PRESET_PROMPTS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => curtainStore.setPrompt(preset.value)}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all hover:bg-teal-50 hover:border-teal-200 bg-white"
                      style={{ color: ACCENT_COLOR, borderColor: BORDER_COLOR }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={(e) => curtainStore.setPrompt(e.target.value)}
                    placeholder="e.g. Modern grey linen curtains..."
                    className="flex min-h-[140px] w-full rounded-2xl border bg-white px-4 py-3 text-base shadow-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                    style={{
                      borderColor: BORDER_COLOR,
                      outlineColor: ACCENT_COLOR,
                    }}
                  />
                  <Sparkles
                    className="absolute bottom-4 right-4 pointer-events-none opacity-20"
                    size={20}
                    color={ACCENT_COLOR}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading || !previewImage}
                className="w-full h-14 rounded-xl text-white font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: ACCENT_COLOR,
                  boxShadow: `0 8px 25px ${ACCENT_COLOR}40`,
                }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" /> Generating...
                  </>
                ) : (
                  <>
                    <Wand2 /> Generate Curtain
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* RIGHT COLUMN: RESULT */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-7"
          >
            <div
              className="h-full bg-white rounded-3xl p-2 md:p-3 shadow-xl flex flex-col"
              style={{ border: `1px solid ${BORDER_COLOR}` }}
            >
              <div
                className="flex-1 rounded-2xl bg-slate-50 border-2 border-dashed relative overflow-hidden min-h-[450px] flex items-center justify-center"
                style={{ borderColor: BORDER_COLOR }}
              >
                <AnimatePresence mode="wait">
                  {/* State: Empty */}
                  {!previewImage && !isLoading && !resultImage && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center p-8 max-w-sm"
                    >
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-white shadow-sm"
                        style={{ border: `1px solid ${BORDER_COLOR}` }}
                      >
                        <ImageIcon size={30} style={{ color: SUBTLE_COLOR }} />
                      </div>
                      <h3 className="font-bold text-xl text-gray-900 mb-2">
                        Ready to Visualize
                      </h3>
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: SUBTLE_COLOR }}
                      >
                        Your generated design will appear here. Start by
                        uploading a photo.
                      </p>
                    </motion.div>
                  )}

                  {/* State: Loading */}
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
                          style={{ backgroundColor: ACCENT_COLOR }}
                        ></div>
                        <div
                          className="relative w-20 h-20 bg-white border-2 rounded-full flex items-center justify-center shadow-lg"
                          style={{ borderColor: ACCENT_COLOR }}
                        >
                          <Loader2
                            className="h-10 w-10 animate-spin"
                            style={{ color: ACCENT_COLOR }}
                          />
                        </div>
                      </div>
                      <h4 className="text-xl font-bold text-gray-900">
                        AI is Designing
                      </h4>
                      <p
                        className="mt-2 text-sm"
                        style={{ color: SUBTLE_COLOR }}
                      >
                        Analyzing room structure & applying fabrics...
                      </p>
                    </motion.div>
                  )}

                  {/* State: Result */}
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

                      {/* Overlay: Download */}
                      <div className="absolute top-4 right-4">
                        <button
                          onClick={handleDownload}
                          className="flex items-center h-10 px-4 rounded-xl bg-white hover:bg-gray-50 text-black border shadow-lg gap-2 transition-colors font-semibold text-sm"
                          style={{ borderColor: BORDER_COLOR }}
                        >
                          <Download size={16} style={{ color: ACCENT_COLOR }} />{" "}
                          Download
                        </button>
                      </div>

                      {/* Overlay: Info */}
                      <div className="absolute bottom-4 left-4 right-4">
                        <div
                          className="bg-white/95 backdrop-blur p-4 rounded-xl border shadow-lg"
                          style={{ borderColor: BORDER_COLOR }}
                        >
                          <div className="flex items-start gap-3">
                            <Sparkles
                              size={16}
                              className="mt-1 shrink-0"
                              style={{ color: ACCENT_COLOR }}
                            />
                            <div>
                              <p
                                className="text-[10px] font-bold uppercase tracking-wider mb-1"
                                style={{ color: ACCENT_COLOR }}
                              >
                                Generated With AI
                              </p>
                              <p className="text-sm font-medium text-gray-700 line-clamp-2">
                                "{prompt}"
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
    </div>
  );
});

export default GeneratorPage;
