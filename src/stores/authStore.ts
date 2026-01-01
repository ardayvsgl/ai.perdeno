import { supabase } from "@/lib/supabase";
import { Session, User } from "@supabase/supabase-js";
import { makeAutoObservable, runInAction } from "mobx";
import { curtainStore } from "./curtainStore";

class AuthStore {
  user: User | null = null;
  session: Session | null = null;
  isLoading = true;

  constructor() {
    makeAutoObservable(this);
    this.initialize();
  }

  async initialize() {
    this.isLoading = true;
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      this.setSession(session);

      supabase.auth.onAuthStateChange((_event, session) => {
        this.setSession(session);
      });
    } catch (error) {
      console.error("Auth init error:", error);
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  setSession(session: Session | null) {
    runInAction(() => {
      this.session = session;
      this.user = session?.user ?? null;
      if (session?.user) {
        curtainStore.fetchUserTokens();
      }
    });
  }

  async login(email: string, pass: string) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    if (error) throw error;
  }

  async register(email: string, pass: string) {
    const { error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        emailRedirectTo: `${window.location.origin}`,
      },
    });
    if (error) throw error;
  }

  async logout() {
    await supabase.auth.signOut();
    this.setSession(null);
    curtainStore.clearImages();
  }
}

export const authStore = new AuthStore();
