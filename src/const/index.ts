// --- 1. PRODUCT TYPES ---
export const PRODUCT_TYPES = [
  {
    id: "tul",
    label: "Tül Perde",
    value: "sheer tulle curtains",
    desc: "Hafif ve zarif",
  },
  {
    id: "fon",
    label: "Fon / Blackout",
    value: "thick blackout drapes",
    desc: "Tam kapanma & şık",
  },
  {
    id: "stor",
    label: "Stor Perde",
    value: "roller blinds",
    desc: "Modern ve pratik",
  },
  {
    id: "zebra",
    label: "Zebra Perde",
    value: "zebra blinds",
    desc: "Çizgili mekanizma",
  },
  {
    id: "katlamali",
    label: "Katlamalı Perde",
    value: "roman shades",
    desc: "Klasik katlamalı model",
  },
  {
    id: "jaluzi",
    label: "Jaluzi Perde",
    value: "venetian blinds",
    desc: "Ahşap veya metal şeritler",
  },
];

// --- 2. SEWING / HEADING STYLES ---
export const SEWING_OPTIONS = [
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
export const COLOR_OPTIONS = [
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
export const PATTERN_OPTIONS = [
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

export const POPULAR_PRODUCTS_DATA = [
  {
    id: 1,
    title: "İskandinav Keten Tül",
    category: "Tül Perde",
    price: "₺450 / mt",
    sales: 1240,
    rating: 4.9,
    image: "/images/tül.jpg",
    tags: ["Trend", "Doğal Doku"],
    description:
      "Doğal ışığı yumuşatan, minimalist İskandinav tarzı keten dokulu tül.",
    // Config: Tül, S-Pile (Modern Döküm), Düz Desen, Bej Rengi
    config: {
      productId: "tul",
      sewingId: "s_pile",
      patternId: "duz",
      colorHex: "#F5F5DC",
    },
  },
  {
    id: 2,
    title: "Tam Karartma Blackout",
    category: "Fon Perde",
    price: "₺850 / mt",
    sales: 980,
    rating: 4.8,
    image: "/images/fon.jpg",
    tags: ["Uyku Dostu", "Isı Yalıtımı"],
    description:
      "%100 ışık kesici özelliği ile yatak odaları ve sinema odaları için ideal.",
    // Config: Fon, Normal Pile (Klasik), Düz, Siyah
    config: {
      productId: "fon",
      sewingId: "normal",
      patternId: "duz",
      colorHex: "#000000",
    },
  },
  {
    id: 3,
    title: "Motorlu Akıllı Stor",
    category: "Mekanizmalı",
    price: "₺2.100 / adet",
    sales: 450,
    rating: 5.0,
    image: "/images/stor.jpg",
    tags: ["Akıllı Ev", "Uzaktan Kumanda"],
    description:
      "Sesli komut ve mobil uygulama ile kontrol edilebilen modern stor.",
    // Config: Stor, Normal (Mekanizmalı için standart), Düz, Açık Gri
    config: {
      productId: "stor",
      sewingId: "normal", // Storlarda dikiş olmaz ama sistem hatası vermemesi için default seçiyoruz
      patternId: "duz",
      colorHex: "#D3D3D3",
    },
  },
  {
    id: 4,
    title: "Rustik Ahşap Jaluzi",
    category: "Jaluzi",
    price: "₺1.800 / m²",
    sales: 620,
    rating: 4.7,
    image: "/images/jaluzi.jpg",
    tags: ["Vintage", "Ahşap"],
    description:
      "Gerçek ağaç dokusuyla ofis ve çalışma odalarına sıcaklık katar.",
    // Config: Jaluzi, Kuşgözü (Rustik boru uyumu için), Düz, Kahverengi
    config: {
      productId: "jaluzi",
      sewingId: "kusgozu",
      patternId: "duz",
      colorHex: "#8B4513",
    },
  },
  {
    id: 5,
    title: "Antrasit S-Pile Fon",
    category: "Fon Perde",
    price: "₺950 / mt",
    sales: 810,
    rating: 4.8,
    image: "/images/fon.jpg",
    tags: ["Modern", "S-Pile"],
    description:
      "Modern salonların vazgeçilmezi, kusursuz dökümlü antrasit fon.",
    // Config: Fon, S-Pile, Düz, Antrasit
    config: {
      productId: "fon",
      sewingId: "s_pile",
      patternId: "duz",
      colorHex: "#36454F",
    },
  },
  {
    id: 6,
    title: "Bambu Zebra Perde",
    category: "Zebra",
    price: "₺650 / m²",
    sales: 1500,
    rating: 4.6,
    image: "/images/zebra.jpg",
    tags: ["Ekonomik", "Pratik"],
    description:
      "Hem tül hem güneşlik işlevi gören, doğal bambu görünümlü pratik çözüm.",
    // Config: Zebra, Normal, Geometrik (Çizgili yapı için), Toprak/Krem Rengi
    config: {
      productId: "zebra",
      sewingId: "normal",
      patternId: "geometrik",
      colorHex: "#EADDCD", // Bambu rengine yakın özel bir hex
    },
  },
];
