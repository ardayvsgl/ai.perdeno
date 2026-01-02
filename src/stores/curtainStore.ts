import { supabase } from "@/lib/supabase";
import { makeAutoObservable, runInAction } from "mobx";
import { authStore } from "./authStore";
import { galleryStore } from "./galleryStore";

// Frontend'den gelecek konfigürasyon verisinin tipi
export interface GeneratorConfig {
  productValue: string;
  sewingValue: string;
  patternValue: string;
  colorHex: string;
  productId?: string;
  sewingId?: string;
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
      this.error = "Please select a valid image file.";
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

  // --- GÜNCELLENEN KISIM ---
  // Artık dışarıdan config objesi alıyor
  async generateCurtain(config: GeneratorConfig) {
    // 1. Validation Logic
    if (!this.previewImage) {
      const msg = "Lütfen önce bir oda fotoğrafı yükleyin.";
      this.error = msg;
      throw new Error(msg);
    }

    // 2. State Setup
    this.isLoading = true;
    this.error = null;
    this.resultImage = null;

    try {
      const { data, error } = await supabase.functions.invoke(
        "generate-curtain",
        {
          body: {
            image: this.previewImage,
            config: config, // { productValue, sewingValue, colorHex, ... }
          },
        }
      );

      if (error) {
        throw new Error(error.message || "Yapay zeka servisine bağlanılamadı.");
      }

      if (!data?.resultImage) {
        throw new Error("Servisten görüntü alınamadı.");
      }

      // 4. Success Handling
      runInAction(() => {
        this.resultImage = data.resultImage;

        // Galeri ve token bilgilerini güncelle
        if (galleryStore.images.length !== 0) galleryStore.fetchUserImages();
        this.fetchUserTokens();
      });
    } catch (err: any) {
      // 5. Error Handling
      runInAction(() => {
        console.error(err);
        this.error = err.message || "Beklenmedik bir hata oluştu.";
      });
      throw err;
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }
}

export const curtainStore = new CurtainStore();
