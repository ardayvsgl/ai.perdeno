import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthGuard } from "../components/AuthGuard";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// --- SEO VE METADATA AYARLARI ---
export const metadata: Metadata = {
  title: {
    default: "Perdeno AI | AI Powered Curtain Design",
    template: "%s | Perdeno AI",
  },
  description:
    "Visualize your dream curtains in seconds. Upload your room photo, describe your style, and let Perdeno AI generate realistic interior designs.",
  applicationName: "Perdeno AI",
  authors: [{ name: "Perdeno Team" }],
  keywords: [
    "AI interior design",
    "curtain visualizer",
    "home decor AI",
    "virtual staging",
    "perde tasarımı",
    "yapay zeka dekorasyon",
  ],
  // Dosya yapına uygun İkon Ayarları
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  // Manifest dosyanı public klasöründen çeker
  manifest: "/site.webmanifest",
  // Sosyal Medya Paylaşımları için (Open Graph)
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://perdeno.ai", // Domainini alınca burayı güncelle
    title: "Perdeno AI - Visualize Your Dream Curtains",
    description:
      "Transform your room with AI-generated curtain designs instantly.",
    siteName: "Perdeno AI",
    images: [
      {
        url: "/logo.png", // Paylaşımlarda logo veya özel bir kapak görseli görünür
        width: 800,
        height: 600,
        alt: "Perdeno AI Preview",
      },
    ],
  },
  // Twitter Kartları
  twitter: {
    card: "summary_large_image",
    title: "Perdeno AI",
    description: "AI Powered Curtain Visualization Tool",
    images: ["/logo.png"],
  },
};

// Mobil uyumluluk ve tema rengi
export const viewport: Viewport = {
  themeColor: "#005F56", // Senin ACCENT rengin
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* AuthGuard tüm sayfaları kontrol edecek */}
        <AuthGuard>{children}</AuthGuard>

        <ToastContainer
          position="bottom-right"
          autoClose={4000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          limit={3}
        />
      </body>
    </html>
  );
}
