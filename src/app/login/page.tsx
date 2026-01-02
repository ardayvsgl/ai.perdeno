"use client";

import { authStore } from "@/stores/authStore";
import { AlertCircle, ArrowRight, Loader2, Lock, Mail } from "lucide-react";
import { observer } from "mobx-react-lite";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

// const ACCENT kaldırıldı, artık CSS variable kullanılıyor.

const LoginPage = observer(() => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authStore.login(email, password);
      router.push("/");
    } catch (err: any) {
      // Backend hatası gelmezse varsayılan mesajı çevirdik
      setError(err.message || "Giriş başarısız");
    } finally {
      setLoading(false);
    }
  };

  return (
    // text-[#1A1A1A] -> text-main
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 font-sans text-main">
      {/* border-gray-100 -> border-borderLine (opsiyonel, uyumluluk için) */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-borderLine">
        <div className="p-8 text-center bg-white border-b border-borderLine">
          <div className="w-12 h-12 relative mx-auto mb-4">
            {/* Logo path'in projenle aynı olduğundan emin ol */}
            <Image src="/logo.png" alt="Logo" fill className="object-contain" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            Tekrar Hoş Geldiniz
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            Yapay zeka tasarımlarınıza erişmek için giriş yapın
          </p>
        </div>

        <div className="p-8 pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm flex items-center gap-2">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 ml-1">
                E-posta
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-3 text-gray-400"
                  size={18}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  // focus renkleri brand'e çekildi
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 ml-1">
                Şifre
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-3 text-gray-400"
                  size={18}
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  // focus renkleri brand'e çekildi
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              // bg-brand ve shadow-brand eklendi
              className="w-full py-3 rounded-xl text-white font-bold shadow-lg shadow-brand/20 flex items-center justify-center gap-2 mt-4 hover:opacity-90 transition-opacity bg-brand"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  Giriş Yap <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Hesabınız yok mu?{" "}
              <Link
                href="/register"
                className="font-bold hover:underline text-brand"
              >
                Kayıt Ol
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

export default LoginPage;
