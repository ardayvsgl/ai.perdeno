"use client";

import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Star,
  Store,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

// --- AYARLAR ---
const PARTNER_PROJECT_URL = process.env.NEXT_PUBLIC_PARTNER_PROJECT_URL || "";
const PARTNER_ANON_KEY = process.env.NEXT_PUBLIC_PARTNER_ANON_KEY || "";
const MAIN_SITE_URL = "https://perdeno.com";

// --- TİP TANIMLARI ---
interface Retailer {
  id: string;
  name: string;
  address: string;
  rating: number;
  user_ratings_total: number;
  isOpen: boolean | null;
  photo_reference?: string | null;
  geometry?: {
    location: {
      lat: number;
      lng: number;
    };
  };
  isPartner?: boolean;
  customImageUrl?: string;
  phone?: string;
}

// --- SLUG OLUŞTURUCU ---
const createSlug = (text: string) => {
  const trMap: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    Ç: "C",
    Ğ: "G",
    İ: "I",
    Ö: "O",
    Ş: "S",
    Ü: "U",
  };
  const trChars = text.replace(/[çğıöşüÇĞİÖŞÜ]/g, (char) => trMap[char]);
  return trChars
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
};

export default function RetailersPage() {
  const [googleStores, setGoogleStores] = useState<Retailer[]>([]);
  const [partnerStores, setPartnerStores] = useState<Retailer[]>([]);
  const [loadingPartners, setLoadingPartners] = useState(true);
  const [loadingGoogle, setLoadingGoogle] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  // 1. PARTNER FETCH
  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const res = await fetch(
          `${PARTNER_PROJECT_URL}/rest/v1/shop_profile_view?select=*`,
          {
            headers: {
              apikey: PARTNER_ANON_KEY,
              Authorization: `Bearer ${PARTNER_ANON_KEY}`,
            },
          }
        );

        if (!res.ok) throw new Error("Partner fetch failed");
        const data = await res.json();

        const mappedPartners: Retailer[] = data.map((p: any) => ({
          id: `partner-${p.id}`,
          name: p.shop_name || p.name,
          address: p.address || "Bağdat Caddesi No: 42, Kadıköy / İstanbul",
          rating: p.rating || 5.0,
          user_ratings_total: 120,
          isOpen: true,
          isPartner: true,
          customImageUrl: p.logo_url || p.image_url,
          phone: p.phone || "111111111", // Telefon verisi buradan geliyor
          geometry: {
            location: {
              lat: p.latitude || 0,
              lng: p.longitude || 0,
            },
          },
        }));

        setPartnerStores(mappedPartners);
      } catch (err) {
        console.error("Partner view error:", err);
      } finally {
        setLoadingPartners(false);
      }
    };

    fetchPartners();
  }, []);

  // 2. GOOGLE FETCH
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Tarayıcınız konum servisini desteklemiyor.");
      setLoadingGoogle(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const { data, error: funcError } = await supabase.functions.invoke(
            "search-retailers",
            { body: { lat: latitude, lng: longitude } }
          );

          if (funcError) throw new Error(funcError.message);
          if (data.error) throw new Error(data.error);

          const sortedStores = data.places.sort(
            (a: Retailer, b: Retailer) => b.rating - a.rating
          );
          setGoogleStores(sortedStores);
        } catch (err: any) {
          console.error("Google store fetch error:", err);
          setLocationError("Yakındaki mağazalar yüklenemedi.");
        } finally {
          setLoadingGoogle(false);
        }
      },
      (geoError) => {
        setLocationError("Konum izni verilmedi.");
        setLoadingGoogle(false);
      }
    );
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans text-main">
      <main className="mx-auto w-full max-w-7xl px-4 py-10">
        <div className="text-center mb-12 space-y-4">
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold border border-brand/20 bg-brand/5 text-brand shadow-sm">
            <Store size={12} className="mr-1.5" /> RETAIL NETWORK
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900">
            Perdeno <span className="text-brand">Çözüm Ortakları</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-500">
            Premium iş ortaklarımız ve size en yakın satış noktaları tek
            ekranda.
          </p>
        </div>

        {/* --- PARTNER SECTION --- */}
        {!loadingPartners && partnerStores.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center gap-3 mb-8 px-2">
              {/* İKON ARKA PLANI: BRAND RENGİ YAPILDI */}
              <div className="p-2 bg-brand/10 border border-brand/20 rounded-full text-brand">
                <Crown size={24} className="fill-brand/20" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Öne Çıkan İş Ortakları
                </h2>
                <p className="text-sm text-gray-500">
                  Perdeno onaylı, yüksek hizmet kalitesi sunan mağazalar.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {partnerStores.map((store, index) => (
                <StoreCard key={store.id} store={store} index={index} />
              ))}
            </div>
          </div>
        )}

        {/* --- GOOGLE SECTION --- */}
        <div>
          <div className="flex items-center gap-3 mb-8 px-2">
            <div className="p-2 bg-blue-50 border border-blue-100 rounded-full text-brand">
              <MapPin size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Konumunuza En Yakınlar
              </h2>
              <p className="text-sm text-gray-500">
                Google Maps verilerine göre çevrenizdeki mağazalar.
              </p>
            </div>
          </div>

          {loadingGoogle ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4 bg-white/50 rounded-3xl border border-gray-100 backdrop-blur-sm">
              <Loader2 className="w-10 h-10 text-brand animate-spin" />
              <p className="text-gray-500 font-medium">Çevreniz taranıyor...</p>
            </div>
          ) : locationError ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 bg-red-50 rounded-3xl text-center p-6 border border-red-100">
              <AlertCircle className="text-red-500" size={32} />
              <p className="text-red-700 font-medium">{locationError}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {googleStores.map((store, index) => (
                <StoreCard key={store.id} store={store} index={index} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// --- STORE CARD BİLEŞENİ ---
const StoreCard = ({ store, index }: { store: Retailer; index: number }) => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

  let photoUrl = "/images/örnek2.jpg";
  if (store.isPartner) {
    photoUrl = store.customImageUrl || "/images/örnek2.jpg";
  } else if (store.photo_reference) {
    if (store.photo_reference.startsWith("places/")) {
      photoUrl = `https://places.googleapis.com/v1/${store.photo_reference}/media?maxHeightPx=400&maxWidthPx=400&key=${apiKey}`;
    } else {
      photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${store.photo_reference}&key=${apiKey}`;
    }
  }

  const mapsUrl =
    store.geometry && store.geometry.location.lat !== 0
      ? `https://www.google.com/maps/dir/?api=1&destination=${store.geometry.location.lat},${store.geometry.location.lng}&destination_place_id=${store.id}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          store.name + " " + store.address
        )}`;

  const partnerSlug = createSlug(store.name);
  const partnerUrl = `${MAIN_SITE_URL}/magaza/${partnerSlug}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`group flex flex-col h-full bg-white rounded-3xl overflow-hidden transition-all duration-300 relative
        ${
          store.isPartner
            ? "border border-brand/20 shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.1)] ring-1 ring-brand/10"
            : "border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1"
        }
      `}
    >
      {/* PREMIUM ROZET (Sadece Partner) */}
      {store.isPartner && (
        <div className="absolute top-4 left-4 z-20">
          <div className="bg-white/95 backdrop-blur text-brand-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg border border-brand/20 flex items-center gap-1.5">
            <CheckCircle2 size={14} className="fill-brand text-white" />
            ONAYLI PARTNER
          </div>
        </div>
      )}

      {/* 1. Görsel Alanı */}
      <div className="relative h-56 bg-gray-100 overflow-hidden">
        <Image
          src={photoUrl}
          alt={store.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          unoptimized={true}
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 to-transparent opacity-60" />

        {!store.isPartner && store.isOpen !== null && (
          <div
            className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-extrabold backdrop-blur-md border shadow-sm uppercase tracking-wide ${
              store.isOpen
                ? "bg-emerald-500/90 text-white border-emerald-400"
                : "bg-rose-500/90 text-white border-rose-400"
            }`}
          >
            {store.isOpen ? "Şu an Açık" : "Kapalı"}
          </div>
        )}
      </div>

      {/* 2. Bilgi Alanı */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex-1">
          <h3
            className="text-xl font-bold text-gray-900 leading-tight mb-2 group-hover:text-brand transition-colors"
            title={store.name}
          >
            {store.name}
          </h3>

          <div className="flex items-center gap-2 mb-4">
            <div
              className={`flex items-center px-2 py-1 rounded-md border ${
                store.isPartner
                  ? "bg-brand/5 border-brand/10"
                  : "bg-amber-50 border-amber-100"
              }`}
            >
              <span
                className={`font-bold mr-1.5 text-sm ${
                  store.isPartner ? "text-brand-900" : "text-amber-700"
                }`}
              >
                {store.rating}
              </span>
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={12}
                    fill={
                      i < Math.round(store.rating) ? "currentColor" : "none"
                    }
                    className={
                      i < Math.round(store.rating)
                        ? "text-yellow-400"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>
            </div>
            <span className="text-xs text-gray-400 font-medium">
              ({store.user_ratings_total} değerlendirme)
            </span>
          </div>

          {store.isPartner && store.phone && (
            <div className="flex items-center gap-2.5 text-sm text-gray-700 font-medium mb-3 group/phone">
              <div className="w-6 h-6 rounded-full bg-brand/10 flex items-center justify-center shrink-0">
                <Phone size={13} className="text-brand" />
              </div>
              <a
                href={`tel:${store.phone}`}
                className="hover:text-brand transition-colors hover:underline"
              >
                {store.phone}
              </a>
            </div>
          )}

          <div className="flex items-start gap-2.5 text-sm text-gray-500 mb-6">
            <MapPin size={16} className="shrink-0 mt-0.5 text-brand/70" />
            <p className="line-clamp-2 leading-relaxed">{store.address}</p>
          </div>
        </div>

        {/* 3. Butonlar */}
        <div className="mt-auto pt-5 border-t border-gray-100">
          {store.isPartner ? (
            <div className="grid grid-cols-2 gap-3">
              {/* SITEDE GÖR BUTONU - LOGO EKLENDİ */}
              <a
                href={partnerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-white border border-brand/20 text-brand text-sm font-bold py-3 rounded-xl hover:bg-brand/5 hover:border-brand/40 transition-all shadow-sm group/btn"
              >
                {/* Logo Container */}
                <div className="relative w-4 h-4 shrink-0 transition-transform group-hover/btn:scale-110">
                  <Image
                    src="/perdeno.png" // public klasöründeki logonun yolu
                    alt="Perdeno"
                    fill
                    className="object-cover"
                  />
                </div>
                Sitede Gör
              </a>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-brand text-white text-sm font-bold py-3 rounded-xl hover:bg-brand/90 hover:shadow-lg hover:shadow-brand/20 transition-all shadow-md"
              >
                <Navigation size={16} /> Hemen Git
              </a>
            </div>
          ) : (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white text-sm font-bold py-3.5 rounded-xl hover:bg-gray-800 transition-all shadow-md hover:shadow-lg group-hover:scale-[1.02]"
            >
              <Navigation size={16} className="text-gray-400" /> Yol Tarifi Al
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
};
