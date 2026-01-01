import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// Yeni oluşturduğumuz wrapper'ı import ediyoruz
import { MainLayout } from "../components/MainLayout";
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
  metadataBase: new URL("https://ai.perdeno.com"),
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
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ai.perdeno.com",
    title: "Perdeno AI - Visualize Your Dream Curtains",
    description:
      "Transform your room with AI-generated curtain designs instantly.",
    siteName: "Perdeno AI",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 600,
        alt: "Perdeno AI Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Perdeno AI",
    description: "AI Powered Curtain Visualization Tool",
    images: ["/logo.png"],
  },
};

// Mobil uyumluluk ve tema rengi
export const viewport: Viewport = {
  themeColor: "#005F56",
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
        {/* MainLayout içinde AuthGuard ve Topbar mantığı var */}
        <MainLayout>{children}</MainLayout>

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
