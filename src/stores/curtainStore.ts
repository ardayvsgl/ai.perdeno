import { supabase } from "@/lib/supabase";
import { makeAutoObservable, runInAction } from "mobx";
import { authStore } from "./authStore";
import { galleryStore } from "./galleryStore";

// --- TİP TANIMLAMALARI ---

// Tek bir perdenin konfigürasyonu
export interface LayerConfig {
  productValue: string;
  sewingValue?: string | null; // Artık opsiyonel (Stor perde vb. için)
  patternValue?: string | null; // Artık opsiyonel
  colorHex: string;
}

// Frontend'den gelen ana payload (Çoklu katman içerir)
export interface GeneratorPayload {
  layers: LayerConfig[];
}

class CurtainStore {
  // States
  isLoading = false;
  previewImage: string | null = null;
  resultImage: string | null = null;
  error: string | null = null;
  tokens = 0;

  constructor() {
    makeAutoObservable(this);
  }

  get userId() {
    return authStore.session?.user.id;
  }

  async fetchUserTokens() {
    if (!this.userId) return;

    try {
      const { data } = await supabase
        .from("profiles")
        .select("tokens")
        .eq("id", this.userId)
        .single();

      if (data) {
        runInAction(() => {
          this.tokens = data.tokens;
        });
      }
    } catch (err) {
      console.error("Token fetch error", err);
    }
  }

  setFile(file: File) {
    if (!file.type.startsWith("image/")) {
      this.error = "Lütfen geçerli bir resim dosyası seçin.";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      runInAction(() => {
        this.previewImage = reader.result as string;
        this.resultImage = null;
        this.error = null;
      });
    };
    reader.readAsDataURL(file);
  }

  clearImages() {
    this.previewImage = null;
    this.resultImage = null;
    this.error = null;
  }

  // --- GÜNCELLENEN METOD ---
  // Artık GeneratorPayload tipinde veri alıyor ({ layers: [...] })
  async generateCurtain(payload: GeneratorPayload) {
    // 1. Validation Logic
    if (!this.previewImage) {
      const msg = "Lütfen önce bir oda fotoğrafı yükleyin.";
      this.error = msg;
      throw new Error(msg);
    }

    if (!payload.layers || payload.layers.length === 0) {
      const msg = "Lütfen en az bir perde seçimi yapın.";
      this.error = msg;
      throw new Error(msg);
    }

    // 2. State Setup
    this.isLoading = true;
    this.error = null;
    this.resultImage = null;

    try {
      // Backend (Edge Function) tarafına gönderilen veri yapısı:
      // { image: "base64...", config: { layers: [...] } }
      const { data, error } = await supabase.functions.invoke(
        "generate-curtain",
        {
          body: {
            image: this.previewImage,
            config: payload, // Backend bu objeyi parse edip layers'a ulaşacak
          },
        }
      );

      if (error) {
        // Supabase Edge Function hatası
        throw new Error(error.message || "Yapay zeka servisine bağlanılamadı.");
      }

      if (!data?.resultImage) {
        throw new Error("Servisten beklenen görüntü alınamadı.");
      }

      // 4. Success Handling
      runInAction(() => {
        this.resultImage = data.resultImage;

        // Galeri listesini güncelle (Eğer kullanıcı galerideyse anlık düşsün)
        if (galleryStore.images.length !== 0) galleryStore.fetchUserImages();

        // Token bilgisini güncelle
        this.fetchUserTokens();
      });
    } catch (err: any) {
      // 5. Error Handling
      runInAction(() => {
        console.error("Generate Error:", err);
        // Kullanıcıya gösterilecek hata mesajını temizle
        this.error = err.message || "Beklenmedik bir hata oluştu.";
      });
      throw err; // UI tarafında toast göstermek için hatayı fırlatıyoruz
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }
}

export const curtainStore = new CurtainStore();
