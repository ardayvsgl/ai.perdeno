import { supabase } from "@/lib/supabase";
import { makeAutoObservable, runInAction } from "mobx";
import { authStore } from "./authStore";
import { galleryStore } from "./galleryStore";

class CurtainStore {
  // States
  isLoading = false;
  previewImage: string | null = null; // Base64 string for preview & API
  resultImage: string | null = null;
  prompt = "";
  error: string | null = null;
  successMessage: string | null = null;
  tokens = 0; // Token state'i ekle
  constructor() {
    makeAutoObservable(this);
    // Set default prompt
    this.prompt =
      "Heavy luxury velvet curtains in deep emerald green, floor-to-ceiling, elegant pleats, gold curtain rod, dramatic lighting.";
  }

  get userId() {
    const id = authStore.session?.user.id;
    return id;
  }

  async fetchUserTokens() {
    if (!this.userId) return;
    const userId = this.userId;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("tokens")
        .eq("id", userId)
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

  // Actions
  setPrompt(text: string) {
    this.prompt = text;
    this.error = null; // Clear errors when user types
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
        this.resultImage = null; // Clear previous result
        this.error = null;
      });
    };
    reader.readAsDataURL(file);
  }

  clearImages() {
    this.previewImage = null;
    this.resultImage = null;
    this.error = null;
    this.successMessage = null;
  }

  async generateCurtain() {
    if (!this.previewImage) {
      this.error = "Please upload a room photo first.";
      return;
    }

    if (this.prompt.length < 10) {
      this.error = "Description must be at least 10 characters long.";
      return;
    }

    this.isLoading = true;
    this.error = null;
    this.resultImage = null;

    try {
      // Edge Function'a Base64 verisini ve prompt'u gönderiyoruz.
      // Not: Edge Function invocation limiti (Body size) genelde 6MB'dır.
      // Çok büyük görsellerde client-side resize gerekebilir.

      const { data, error } = await supabase.functions.invoke(
        "generate-curtain",
        {
          body: {
            image: this.previewImage, // Base64 string directly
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

      runInAction(() => {
        this.resultImage = data.resultImage;
        this.successMessage = "Curtain design completed successfully.";
        if (galleryStore.images.length !== 0) galleryStore.fetchUserImages();
        this.fetchUserTokens();
      });
    } catch (err: any) {
      runInAction(() => {
        console.error(err);
        this.error = err.message || "An unexpected error occurred.";
      });
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  dismissNotification() {
    this.error = null;
    this.successMessage = null;
  }
}

export const curtainStore = new CurtainStore();
