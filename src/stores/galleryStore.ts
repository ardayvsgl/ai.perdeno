import { supabase } from "@/lib/supabase";
import { makeAutoObservable, runInAction } from "mobx";
import { authStore } from "./authStore";

export interface GalleryItem {
  id: string;
  created_at: string;
  prompt: string;
  original_image_url: string;
  generated_image_url: string;
  token_cost: number;
  product_type: string;
  fabric_pattern: string;
  sewing_style: string;
  color_hex: string;
}

class GalleryStore {
  images: GalleryItem[] = [];
  isLoading = false;
  error: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  get userId() {
    const id = authStore.session?.user.id;
    return id ? id : "";
  }

  fetchUserImages = async () => {
    if (!this.userId) {
      this.error = "Kullanıcı kimliği bulunamadı.";
      return;
    }

    this.isLoading = true;
    this.error = null;

    console.log("Fetching images for user:", this.userId);

    try {
      const { data, error } = await supabase
        .from("images")
        .select("*")
        .eq("user_id", this.userId)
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
