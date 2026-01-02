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
