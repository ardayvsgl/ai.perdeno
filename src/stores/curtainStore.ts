import { supabase } from "@/lib/supabase";
import { makeAutoObservable, runInAction } from "mobx";
import { authStore } from "./authStore";
import { galleryStore } from "./galleryStore";

class CurtainStore {
  // States
  isLoading = false;
  previewImage: string | null = null;
  resultImage: string | null = null;
  prompt = "";
  error: string | null = null;
  tokens = 0;

  constructor() {
    makeAutoObservable(this);
    this.prompt =
      "Heavy luxury velvet curtains in deep emerald green, floor-to-ceiling, elegant pleats, gold curtain rod, dramatic lighting.";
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

  setPrompt(text: string) {
    this.prompt = text;
    this.error = null;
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

  // Fonksiyon artık Promise döndürüyor ve hata fırlatıyor
  async generateCurtain() {
    // 1. Validation Logic
    if (!this.previewImage) {
      const msg = "Please upload a room photo first.";
      this.error = msg;
      throw new Error(msg); // UI yakalasın diye fırlatıyoruz
    }

    if (this.prompt.length < 10) {
      const msg = "Description must be at least 10 characters long.";
      this.error = msg;
      throw new Error(msg);
    }

    // 2. State Setup
    this.isLoading = true;
    this.error = null;
    this.resultImage = null;

    try {
      // 3. API Call
      const { data, error } = await supabase.functions.invoke(
        "generate-curtain",
        {
          body: {
            image: this.previewImage,
            prompt: this.prompt,
          },
        }
      );

      if (error) {
        throw new Error(error.message || "Failed to connect to AI service.");
      }

      if (!data?.resultImage) {
        throw new Error("No image returned from AI service.");
      }

      // 4. Success Handling
      runInAction(() => {
        this.resultImage = data.resultImage;
        if (galleryStore.images.length !== 0) galleryStore.fetchUserImages();
        this.fetchUserTokens();
      });

      // Başarılı olduğunda sessizce bitir, UI toast gösterecek.
    } catch (err: any) {
      // 5. Error Handling
      runInAction(() => {
        console.error(err);
        this.error = err.message || "An unexpected error occurred.";
      });
      throw err; // Hatayı UI'a geri fırlat
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }
}

export const curtainStore = new CurtainStore();
