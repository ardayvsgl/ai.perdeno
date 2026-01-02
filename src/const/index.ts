// const.ts

// --- TYPES ---
export type ProductFeature = "sewing" | "pattern";

export interface ProductType {
  id: string;
  label: string;
  value: string;
  desc: string;
  features: ProductFeature[]; // Özellik kontrolü için yeni alan
}

export interface OptionType {
  id: string;
  label: string;
  value: string;
  desc?: string;
  hex?: string;
}

// --- 1. PRODUCT TYPES ---
export const PRODUCT_TYPES: ProductType[] = [
  {
    id: "tul",
    label: "Tül Perde",
    value: "sheer tulle curtains",
    desc: "Hafif ve zarif",
    features: ["sewing", "pattern"], // Hem dikiş hem desen seçilebilir
  },
  {
    id: "fon",
    label: "Fon / Blackout",
    value: "thick blackout drapes",
    desc: "Tam kapanma & şık",
    features: ["sewing", "pattern"],
  },
  {
    id: "stor",
    label: "Stor Perde",
    value: "roller blinds",
    desc: "Modern ve pratik",
    features: [], // Dikiş ve desen seçilemez
  },
  {
    id: "zebra",
    label: "Zebra Perde",
    value: "zebra blinds",
    desc: "Çizgili mekanizma",
    features: [],
  },
  {
    id: "jaluzi",
    label: "Jaluzi Perde",
    value: "venetian blinds",
    desc: "Ahşap veya metal şeritler",
    features: [],
  },
];

// --- 2. SEWING / HEADING STYLES ---
export const SEWING_OPTIONS: OptionType[] = [
  {
    id: "s_pile",
    label: "S-Pile (Wag)",
    value: "wave fold style",
    desc: "Modern dalgalı görünüm",
  },
  {
    id: "normal",
    label: "Normal Pile",
    value: "pinch pleat style",
    desc: "Klasik pile dikişi",
  },
  {
    id: "amerikan",
    label: "Amerikan Pile",
    value: "american pleat style",
    desc: "İkili veya üçlü katlama",
  },
  {
    id: "kusgozu",
    label: "Kuşgözü (Rustik)",
    value: "grommet top with rustic rod",
    desc: "Boru için halkalı model",
  },
];

// --- 3. COLOR OPTIONS ---
export const COLOR_OPTIONS: OptionType[] = [
  { id: "white", label: "Beyaz", value: "white", hex: "#FFFFFF" },
  { id: "beige", label: "Bej", value: "beige", hex: "#F5F5DC" },
  { id: "grey", label: "Gri", value: "light grey", hex: "#D3D3D3" },
  {
    id: "anthracite",
    label: "Antrasit",
    value: "dark anthracite",
    hex: "#36454F",
  },
  { id: "navy", label: "Lacivert", value: "navy blue", hex: "#000080" },
  { id: "green", label: "Zümrüt", value: "emerald green", hex: "#50C878" },
  { id: "brown", label: "Kahverengi", value: "brown", hex: "#8B4513" },
  { id: "black", label: "Siyah", value: "black", hex: "#000000" },
];

// --- 4. PATTERN OPTIONS ---
export const PATTERN_OPTIONS: OptionType[] = [
  {
    id: "duz",
    label: "Düz / Sade",
    value: "solid color, no pattern",
    desc: "Desensiz, temiz görünüm",
  },
  {
    id: "geometrik",
    label: "Geometrik",
    value: "modern geometric pattern",
    desc: "Modern çizgiler & şekiller",
  },
  {
    id: "raporlu",
    label: "Raporlu Desen",
    value: "seamless repeating intricate pattern",
    desc: "Düzenli tekrarlayan motifler",
  },
  {
    id: "damask",
    label: "Damask",
    value: "classic damask pattern",
    desc: "Klasik işlemeli motifler",
  },
];
