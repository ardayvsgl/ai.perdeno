"use client";

import { motion } from "framer-motion";
import {
  AlertCircle,
  Crown,
  Loader2,
  MapPin,
  Navigation,
  Search,
  Star,
  Store,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase"; // Kendi projenin client'ı (Google function için)

// --- DİĞER PROJE AYARLARI ---
// Bu bilgileri diğer Supabase projenin Settings -> API kısmından almalısın.
const PARTNER_PROJECT_URL = process.env.NEXT_PUBLIC_PARTNER_PROJECT_URL || "";
const PARTNER_ANON_KEY = process.env.NEXT_PUBLIC_PARTNER_ANON_KEY || "";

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

export default function RetailersPage() {
  const [googleStores, setGoogleStores] = useState<Retailer[]>([]);
  const [partnerStores, setPartnerStores] = useState<Retailer[]>([]);

  const [loadingPartners, setLoadingPartners] = useState(true);
  const [loadingGoogle, setLoadingGoogle] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  // 1. ADIM: PARTNER MAĞAZALARI ÇEK (VIEW ÜZERİNDEN REST API)
  useEffect(() => {
    const fetchPartners = async () => {
      try {
        // Supabase REST API'ye direkt fetch atıyoruz
        // view ismi: shop_profile_view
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

        // View'dan gelen veriyi Retailer tipine eşle
        // NOT: Buradaki p.sutun_adi kısımlarını View'ındaki gerçek sütun isimleriyle değiştir!
        const mappedPartners: Retailer[] = data.map((p: any) => ({
          id: `partner-${p.id}`,
          name: p.shop_name || p.name, // View'daki dükkan adı sütunu
          address: p.address || "Adres bilgisi yok",
          rating: p.rating || 5.0,
          user_ratings_total: 100, // Varsa p.review_count
          isOpen: true,
          isPartner: true,
          customImageUrl:
            p.logo_url ||
            p.image_url ||
            "places/ChIJhQCw0aLGyhQR5imS85V6Ro0/photos/AZLasHpGC-BG68JdDycvhdBRrwMkOEIXvxk0DJidJ8pkZ2ogd5Y6gIVHyN7WM-ifZyCfnamfdJwNTaii5pUegPMVZY1aOL3r5y_easNEndrVC38GAFuczcIMxl6rCjis7DuVeX-R-5E-BqNptpJwGGItkBAxPtGtyhVByE-kRHZKJvGVTdQBIi3LY7ANRfhGB_uuaoP3iLsOXgZsZoHpkq_LCl-e8n-IyMeg2SPFxSlcthVd1AeskJOAN_TQyZ-I7Cj57362co3i9o1HD6QKyzMCvnUqP4ALepjb9YzkrhWqTp1HeQ", // View'daki resim sütunu
          phone: p.phone,
          geometry: {
            location: {
              // Eğer view'da lat/lng varsa buraya koy: p.latitude, p.longitude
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

  // 2. ADIM: GOOGLE MAĞAZALARINI ÇEK (Değişiklik yok)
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
            {
              body: { lat: latitude, lng: longitude },
            }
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
        console.error("Geolocation error:", geoError);
        setLocationError(
          "Konum izni verilmediği için en yakın mağazalar listelenemiyor."
        );
        setLoadingGoogle(false);
      }
    );
  }, []); // supabase dependency removed to prevent re-runs

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans text-main">
      <main className="mx-auto w-full max-w-7xl px-4 py-10">
        <div className="text-center mb-12 space-y-4">
          <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold border border-brand/20 bg-brand/5 text-brand">
            <Store size={12} className="mr-1.5" /> RETAIL NETWORK
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900">
            Perdeno <span className="text-brand">Çözüm Ortakları</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-500">
            Özenle seçilmiş partnerlerimiz veya size en yakın satış noktaları.
          </p>
        </div>

        {/* --- BÖLÜM 1: POPÜLER / PARTNER PERDECİLER --- */}
        {!loadingPartners && partnerStores.length > 0 && (
          <div className="mb-16">
            <div className="flex items-center gap-2 mb-6 px-2">
              <Crown className="text-yellow-500 fill-yellow-500" size={24} />
              <h2 className="text-2xl font-bold text-gray-900">
                Öne Çıkan Mağazalar
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {partnerStores.map((store, index) => (
                <StoreCard key={store.id} store={store} index={index} />
              ))}
            </div>
          </div>
        )}

        {/* --- BÖLÜM 2: YAKINDAKİ PERDECİLER (GOOGLE) --- */}
        <div>
          <div className="flex items-center gap-2 mb-6 px-2">
            <MapPin className="text-brand" size={24} />
            <h2 className="text-2xl font-bold text-gray-900">
              Konumunuza En Yakınlar
            </h2>
          </div>

          {loadingGoogle ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 bg-white rounded-3xl border border-gray-100">
              <Loader2 className="w-8 h-8 text-brand animate-spin" />
              <p className="text-gray-500">Çevreniz taranıyor...</p>
            </div>
          ) : locationError ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 bg-red-50 rounded-3xl text-center p-6">
              <AlertCircle className="text-red-500" size={32} />
              <p className="text-red-700 font-medium">{locationError}</p>
              <button
                onClick={() => window.location.reload()}
                className="text-sm underline text-red-600"
              >
                Tekrar Dene
              </button>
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

// --- StoreCard Bileşeni ---

const StoreCard = ({ store, index }: { store: Retailer; index: number }) => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
  let photoUrl = "/placeholder-store.jpg";

  // --- RESİM MANTIĞI ---
  if (store.isPartner && store.customImageUrl) {
    photoUrl = store.customImageUrl;
  } else if (store.photo_reference) {
    if (store.photo_reference.startsWith("places/")) {
      photoUrl = `https://places.googleapis.com/v1/${store.photo_reference}/media?maxHeightPx=400&maxWidthPx=400&key=${apiKey}`;
    } else {
      photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${store.photo_reference}&key=${apiKey}`;
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`group bg-white rounded-3xl border shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden h-full relative ${
        store.isPartner
          ? "border-brand/30 ring-1 ring-brand/10"
          : "border-gray-100"
      }`}
    >
      {/* PARTNER BADGE */}
      {store.isPartner && (
        <div className="absolute top-0 right-0 z-20 bg-brand text-white text-xs font-bold px-3 py-1.5 rounded-bl-xl shadow-md flex items-center gap-1">
          <Crown size={12} className="fill-white" /> ÖNERİLEN
        </div>
      )}

      {/* 1. Görsel Alanı */}
      <div className="relative h-48 bg-gray-100 overflow-hidden">
        <Image
          src={photoUrl}
          alt={store.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          unoptimized={true}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = "/placeholder-store.jpg";
          }}
        />

        {!store.isPartner && store.isOpen !== null && (
          <div
            className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md border shadow-sm ${
              store.isOpen
                ? "bg-green-500/90 text-white border-green-400"
                : "bg-red-500/90 text-white border-red-400"
            }`}
          >
            {store.isOpen ? "Açık" : "Kapalı"}
          </div>
        )}
      </div>

      {/* 2. Bilgi Alanı */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex-1">
          <h3
            className="text-xl font-bold text-gray-900 line-clamp-1 mb-2 group-hover:text-brand transition-colors"
            title={store.name}
          >
            {store.name}
          </h3>

          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center text-yellow-400">
              <span className="font-bold text-gray-900 mr-1.5 text-sm">
                {store.rating}
              </span>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  fill={i < Math.round(store.rating) ? "currentColor" : "none"}
                  className={
                    i < Math.round(store.rating)
                      ? "text-yellow-400"
                      : "text-gray-300"
                  }
                />
              ))}
            </div>
            <span className="text-xs text-gray-400">
              ({store.user_ratings_total} yorum)
            </span>
          </div>

          <div className="flex items-start gap-2 text-sm text-gray-600 mb-4">
            <MapPin size={16} className="shrink-0 mt-0.5 text-brand" />
            <p className="line-clamp-2 leading-relaxed">{store.address}</p>
          </div>
        </div>

        {/* 3. Butonlar */}
        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-100">
          <a
            href={
              store.geometry && store.geometry.location.lat !== 0
                ? `https://www.google.com/maps/dir/?api=1&destination=${store.geometry.location.lat},${store.geometry.location.lng}&destination_place_id=${store.id}`
                : `https://developers.google.com/maps/legacy#LegacyApiNotActivatedMapError{encodeURIComponent(store.name + " " + store.address)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-center gap-2 text-white text-sm font-bold py-3 rounded-xl transition-all shadow-lg ${
              store.isPartner
                ? "bg-gradient-to-r from-brand to-teal-600 hover:scale-105 shadow-brand/30"
                : "bg-brand hover:bg-brand/90 shadow-brand/20"
            }`}
          >
            <Navigation size={16} />{" "}
            {store.isPartner ? "Hemen Git" : "Yol Tarifi"}
          </a>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              store.name
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 bg-gray-50 border border-gray-200 text-gray-700 text-sm font-bold py-3 rounded-xl hover:bg-white hover:border-gray-300 hover:shadow-md transition-all"
          >
            <Search size={16} /> İncele
          </a>
        </div>
      </div>
    </motion.div>
  );
};
