import { supabase } from "@/lib/supabase";
import { makeAutoObservable, runInAction } from "mobx";

export interface GalleryItem {
  id: string;
  created_at: string;
  prompt: string;
  original_image_url: string;
  generated_image_url: string;
  token_cost: number;
}

class GalleryStore {
  images: GalleryItem[] = [];
  isLoading = false;
  error: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  // DÜZELTME BURADA: Arrow Function kullanımı
  // Bu sayede 'this' bağlamı asla kaybolmaz.
  fetchUserImages = async (userId: string) => {
    // if (this.images.length > 0) return; // İsteğe bağlı cache

    this.isLoading = true;
    this.error = null;

    console.log("Fetching images for user:", userId);

    try {
      const { data, error } = await supabase
        .from("images")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      console.log("Images fetched:", data?.length);

      runInAction(() => {
        this.images = data || [];
      });
    } catch (err: any) {
      console.error("Fetch Error:", err);
      runInAction(() => {
        this.error = err.message || "Görseller yüklenirken hata oluştu.";
      });
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  };
}

export const galleryStore = new GalleryStore();
