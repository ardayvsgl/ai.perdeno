"use client";

import { authStore } from "@/stores/authStore";
import { curtainStore } from "@/stores/curtainStore";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Download,
  Layers,
  Loader2,
  Palette,
  Plus,
  Trash2,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// IMPORT DATA AND TYPES FROM CONST
import {
  COLOR_OPTIONS,
  OptionType,
  PATTERN_OPTIONS,
  PRODUCT_TYPES,
  ProductType,
  SEWING_OPTIONS,
} from "../../const";

// --- LOCAL TYPES ---
interface Layer {
  id: string;
  product: ProductType;
  sewing?: OptionType;
  pattern?: OptionType;
  color: string;
}

// --- MAIN COMPONENT ---
const GeneratorContent = observer(() => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { session } = authStore;
  const searchParams = useSearchParams();

  // --- STATE ---
  const [layers, setLayers] = useState<Layer[]>([
    {
      id: "layer-1",
      product: PRODUCT_TYPES[0], // Default: Tül
      sewing: SEWING_OPTIONS[0],
      pattern: PATTERN_OPTIONS[0],
      color: COLOR_OPTIONS[0].hex!,
    },
  ]);

  const [activeLayerId, setActiveLayerId] = useState<string>("layer-1");
  const [showColorPicker, setShowColorPicker] = useState(false);

  // Computed: Active Layer
  const activeLayer = useMemo(
    () => layers.find((l) => l.id === activeLayerId) || layers[0],
    [layers, activeLayerId]
  );

  // --- URL PARAMS HANDLER ---
  useEffect(() => {
    const pId = searchParams.get("product");
    if (pId) {
      const found = PRODUCT_TYPES.find((item) => item.id === pId);
      if (found) updateLayer(activeLayerId, "product", found);
    }
  }, [searchParams]);

  // --- LAYER MANAGERS ---
  const addLayer = () => {
    if (layers.length >= 2) return;

    const newId = `layer-${Date.now()}`;
    const newLayer: Layer = {
      id: newId,
      product: PRODUCT_TYPES[1], // Default: Fon
      sewing: SEWING_OPTIONS[0],
      pattern: PATTERN_OPTIONS[0],
      color: "#36454F",
    };

    setLayers([...layers, newLayer]);
    setActiveLayerId(newId);
    toast.success("Yeni katman eklendi.");
  };

  const removeLayer = (id: string) => {
    if (layers.length <= 1) {
      toast.warn("En az bir perde olmalıdır.");
      return;
    }
    const newLayers = layers.filter((l) => l.id !== id);
    setLayers(newLayers);
    setActiveLayerId(newLayers[0].id);
  };

  const updateLayer = (layerId: string, field: keyof Layer, value: any) => {
    setLayers((prev) =>
      prev.map((layer) => {
        if (layer.id !== layerId) return layer;

        // Ürün değiştiğinde özellik kontrolü (features)
        if (field === "product") {
          const newProduct = value as ProductType;
          const supportsSewing = newProduct.features.includes("sewing");
          const supportsPattern = newProduct.features.includes("pattern");

          return {
            ...layer,
            product: newProduct,
            sewing: supportsSewing
              ? layer.sewing || SEWING_OPTIONS[0]
              : undefined,
            pattern: supportsPattern
              ? layer.pattern || PATTERN_OPTIONS[0]
              : undefined,
          };
        }

        return { ...layer, [field]: value };
      })
    );
  };

  // --- SUBMIT HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!curtainStore.previewImage) {
      toast.warn("Lütfen önce bir oda fotoğrafı yükleyin.");
      return;
    }

    try {
      const payload = {
        layers: layers.map((l) => ({
          productValue: l.product.value,
          sewingValue: l.sewing?.value || null,
          patternValue: l.pattern?.value || null,
          colorHex: l.color,
        })),
      };

      await curtainStore.generateCurtain(payload);
      toast.success("Tasarım başarıyla oluşturuldu!");
    } catch (err: any) {
      toast.error(err.message || "Bir hata oluştu.");
    }
  };

  // --- FILE HANDLERS ---
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) curtainStore.setFile(file);
  };

  const handleClearImage = () => {
    curtainStore.clearImages();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDownload = () => {
    if (!curtainStore.resultImage) return;
    window.open(curtainStore.resultImage, "_blank");
  };

  return (
    <div className="min-h-screen font-sans bg-gray-50/50 pb-20 text-main">
      <main className="mx-auto w-full max-w-[1400px] px-4 py-8 lg:py-12">
        <HeaderSection />

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* --- LEFT COLUMN: CONFIGURATION --- */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4 flex flex-col gap-6"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-borderLine p-5">
              {/* LAYERS TABS */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Layers className="text-brand" size={20} /> Perdelerim
                </h2>
                {layers.length < 2 && (
                  <button
                    type="button"
                    onClick={addLayer}
                    className="text-xs flex items-center gap-1 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-md transition font-medium text-gray-700"
                  >
                    <Plus size={14} /> Ürün Ekle
                  </button>
                )}
              </div>

              {/* LAYER CARDS */}
              <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-thin">
                {layers.map((layer, index) => (
                  <div
                    key={layer.id}
                    onClick={() => setActiveLayerId(layer.id)}
                    className={`flex-1 min-w-[120px] p-3 rounded-xl border cursor-pointer transition-all relative group ${
                      activeLayerId === layer.id
                        ? "bg-brand/5 border-brand ring-1 ring-brand"
                        : "bg-white border-gray-200 hover:border-brand/30"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-gray-400">
                        #{index + 1}
                      </span>
                      {layers.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeLayer(layer.id);
                          }}
                          className="text-gray-300 hover:text-red-500 transition"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <p
                      className={`text-sm font-bold mt-1 ${
                        activeLayerId === layer.id
                          ? "text-brand"
                          : "text-gray-700"
                      }`}
                    >
                      {layer.product.label}
                    </p>
                    <div className="flex gap-1 mt-2">
                      <div
                        className="w-3 h-3 rounded-full border border-gray-200"
                        style={{ backgroundColor: layer.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="w-full h-px bg-gray-100 mb-6"></div>

              {/* FORM AREA FOR ACTIVE LAYER */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* 1. PRODUCT TYPE */}
                <div className="space-y-3">
                  <SectionLabel text="Ürün Tipi" />
                  <div className="grid grid-cols-2 gap-2">
                    {PRODUCT_TYPES.map((item) => (
                      <SelectionCard
                        key={item.id}
                        item={item}
                        isSelected={activeLayer.product.id === item.id}
                        onClick={() =>
                          updateLayer(activeLayer.id, "product", item)
                        }
                      />
                    ))}
                  </div>
                </div>

                {/* 2. COLOR PICKER */}
                <div className="space-y-3">
                  <SectionLabel text="Renk Seçimi" />
                  <div className="p-1 rounded-xl border border-borderLine bg-gray-50">
                    <div
                      className="flex items-center gap-3 p-2 cursor-pointer"
                      onClick={() => setShowColorPicker(!showColorPicker)}
                    >
                      <div
                        className="w-10 h-10 rounded-full border-2 border-white shadow-md"
                        style={{ backgroundColor: activeLayer.color }}
                      />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 font-medium">
                          Seçilen Renk
                        </p>
                        <p className="text-sm font-bold font-mono text-gray-700 uppercase">
                          {activeLayer.color}
                        </p>
                      </div>
                      <div
                        className={`bg-white p-2 rounded-lg border transition-colors ${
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
                              color={activeLayer.color}
                              onChange={(val) =>
                                updateLayer(activeLayer.id, "color", val)
                              }
                              style={{ width: "100%", height: "140px" }}
                            />
                            <div className="flex gap-2 flex-wrap justify-center">
                              {COLOR_OPTIONS.map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() =>
                                    updateLayer(activeLayer.id, "color", c.hex)
                                  }
                                  className={`w-6 h-6 rounded-full border ${
                                    activeLayer.color === c.hex
                                      ? "ring-2 ring-brand ring-offset-1"
                                      : "border-gray-200"
                                  }`}
                                  style={{ backgroundColor: c.hex }}
                                />
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* 3. SEWING STYLE (CONDITIONAL) */}
                <AnimatePresence>
                  {activeLayer.product.features.includes("sewing") && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-3 overflow-hidden"
                    >
                      <SectionLabel text="Dikiş Stili" />
                      <div className="grid grid-cols-2 gap-2">
                        {SEWING_OPTIONS.map((item) => (
                          <SelectionCard
                            key={item.id}
                            item={item}
                            isSelected={activeLayer.sewing?.id === item.id}
                            onClick={() =>
                              updateLayer(activeLayer.id, "sewing", item)
                            }
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 4. PATTERN (CONDITIONAL) */}
                <AnimatePresence>
                  {activeLayer.product.features.includes("pattern") && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-3 overflow-hidden"
                    >
                      <SectionLabel text="Desen / Doku" />
                      <div className="grid grid-cols-2 gap-2">
                        {PATTERN_OPTIONS.map((item) => (
                          <SelectionCard
                            key={item.id}
                            item={item}
                            isSelected={activeLayer.pattern?.id === item.id}
                            onClick={() =>
                              updateLayer(activeLayer.id, "pattern", item)
                            }
                            description={item.desc}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={curtainStore.isLoading}
                  className="w-full h-14 mt-4 rounded-xl text-white font-bold text-lg shadow-xl shadow-brand/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70 bg-brand hover:bg-brand/90"
                >
                  {curtainStore.isLoading ? (
                    <>
                      <Loader2 className="animate-spin" /> Tasarlanıyor...
                    </>
                  ) : (
                    <>
                      <Wand2 /> Oluştur ({layers.length} Ürün)
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>

          {/* --- RIGHT COLUMN: VISUAL FLOW (PREVIEW) --- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-8 flex flex-col gap-6 sticky top-8 h-fit"
          >
            {/* INPUT AREA */}
            <div className="bg-white rounded-3xl p-2 shadow-lg border border-gray-100">
              <div className="bg-slate-50 rounded-2xl p-6 border-2 border-dashed border-gray-200 relative group min-h-[250px] flex flex-col items-center justify-center">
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
                    className="cursor-pointer text-center"
                  >
                    <div className="w-14 h-14 rounded-full bg-blue-50 text-brand mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <UploadCloud size={28} />
                    </div>
                    <h3 className="text-base font-bold text-gray-700">
                      Oda Fotoğrafı Yükle
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      JPG, PNG (Max 10MB)
                    </p>
                  </div>
                ) : (
                  <div className="relative w-full h-[300px] rounded-xl overflow-hidden">
                    <Image
                      src={curtainStore.previewImage}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                    <button
                      onClick={handleClearImage}
                      className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full text-red-500 shadow hover:bg-red-50 transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* OUTPUT AREA */}
            <div className="bg-white rounded-3xl p-2 shadow-2xl border border-gray-100 min-h-[500px] relative">
              <div className="w-full h-[500px] bg-gray-900 rounded-2xl overflow-hidden relative flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {curtainStore.resultImage ? (
                    <motion.div
                      key="res"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="relative w-full h-full group"
                    >
                      <Image
                        src={curtainStore.resultImage}
                        alt="Result"
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-6">
                        <div className="text-white text-sm">
                          {layers.map((l) => (
                            <div
                              key={l.id}
                              className="mb-1 font-medium flex items-center gap-2"
                            >
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: l.color }}
                              ></span>
                              {l.product.label}
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={handleDownload}
                          className="bg-white text-black px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-gray-100 transition"
                        >
                          <Download size={16} /> İndir
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="text-gray-500 text-center flex flex-col items-center">
                      {curtainStore.isLoading ? (
                        <>
                          <Loader2 className="animate-spin w-10 h-10 mb-4 text-brand" />
                          <p className="animate-pulse">
                            Yapay zeka odayı tasarlıyor...
                          </p>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-12 h-12 mb-4 text-gray-700" />
                          <p>Sol taraftan seçim yap ve tasarla</p>
                        </>
                      )}
                    </div>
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
  <div className="text-center mb-10 pt-4">
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/5 border border-brand/20 text-brand text-xs font-bold mb-4">
      <Layers size={14} /> ÇOK KATMANLI TASARIM MODU
    </div>
    <h1 className="text-3xl font-extrabold text-main">
      Perdeno<span className="text-brand">AI</span> Studio
    </h1>
  </div>
);

const SectionLabel = ({ text }: { text: string }) => (
  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 pl-1">
    {text}
  </h4>
);

interface SelectionCardProps {
  item: OptionType | ProductType;
  isSelected: boolean;
  onClick: () => void;
  description?: string;
}

const SelectionCard = ({
  item,
  isSelected,
  onClick,
  description,
}: SelectionCardProps) => (
  <div
    onClick={onClick}
    className={`cursor-pointer p-3 rounded-xl border transition-all duration-200 relative overflow-hidden ${
      isSelected
        ? "bg-brand/5 border-brand ring-1 ring-brand shadow-sm"
        : "bg-white border-borderLine hover:border-brand/40"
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
      {/* description yoksa item.desc'i (ProductType için) kontrol et */}
      {(description || (item as any).desc) && (
        <span className="text-[10px] text-gray-400 leading-tight">
          {description || (item as any).desc}
        </span>
      )}
    </div>
    {isSelected && (
      <CheckCircle2 size={14} className="absolute top-2 right-2 text-brand" />
    )}
  </div>
);

const GeneratorPage = () => (
  <Suspense
    fallback={
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="animate-spin text-brand" />
      </div>
    }
  >
    <GeneratorContent />
  </Suspense>
);

export default GeneratorPage;
