import { supabase } from "@/lib/supabase";
import { makeAutoObservable, runInAction } from "mobx";
import { authStore } from "./authStore";
import { LayerConfig } from "./curtainStore";

// --- TİP TANIMLAMALARI ---

// Supabase'den ham dönen verinin tipi (Database Schema ile birebir)
interface RawImageLayer {
  layer_index: number;
  product_type: string;
  sewing_style: string | null;
  fabric_pattern: string | null;
  color_hex: string;
}

interface RawGalleryItem {
  id: string;
  created_at: string;
  prompt: string;
  original_image_url: string;
  generated_image_url: string;
  token_cost: number;
  image_layers: RawImageLayer[]; // Supabase join ile burayı array olarak döner
}

// Frontend'de kullanacağımız temizlenmiş tip
export interface GalleryItem {
  id: string;
  created_at: string;
  prompt: string;
  original_image_url: string;
  generated_image_url: string;
  token_cost: number;
  layers: LayerConfig[]; // Frontend uyumlu yapı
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

    try {
      // JOIN SORGUSU:
      // images tablosundaki her şeyi al (*)
      // VE image_layers tablosundaki ilişkili verileri al (image_layers(*))
      const { data, error } = await supabase
        .from("images")
        .select(
          `
          *,
          image_layers (
            layer_index,
            product_type,
            sewing_style,
            fabric_pattern,
            color_hex
          )
        `
        )
        .eq("user_id", this.userId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      runInAction(() => {
        // Ham veriyi (RawGalleryItem) alıp Frontend tipine (GalleryItem) çeviriyoruz
        this.images = (data as unknown as RawGalleryItem[]).map((img) => {
          // Katmanları index sırasına göre dizelim (0: Arka, 1: Ön gibi)
          const sortedLayers = (img.image_layers || []).sort(
            (a, b) => a.layer_index - b.layer_index
          );

          // DB kolon isimlerini Frontend prop isimlerine map'liyoruz
          const mappedLayers: LayerConfig[] = sortedLayers.map((layer) => ({
            productValue: layer.product_type,
            sewingValue: layer.sewing_style,
            patternValue: layer.fabric_pattern,
            colorHex: layer.color_hex,
          }));

          return {
            id: img.id,
            created_at: img.created_at,
            prompt: img.prompt,
            original_image_url: img.original_image_url,
            generated_image_url: img.generated_image_url,
            token_cost: img.token_cost,
            layers: mappedLayers,
          };
        });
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
