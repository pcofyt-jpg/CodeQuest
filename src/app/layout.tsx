import type { Metadata, Viewport } from "next";
import "@fontsource-variable/nunito";
import "@fontsource-variable/rubik";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { APP_CSP } from "@/lib/security";
import { AppChrome } from "@/components/shell/AppChrome";

export const metadata: Metadata = {
  title: "CodeQuest — учимся делать сайты",
  description: "Учебная студия: дети 9–12 лет создают сайты и мини-игры на HTML, CSS и JavaScript.",
  robots: { index: false, follow: false },
  applicationName: "CodeQuest",
  appleWebApp: {
    capable: true,
    title: "CodeQuest",
    statusBarStyle: "default",
  },
  icons: {
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Android: клавиатура уменьшает экран страницы, а не закрывает собой редактор.
  interactiveWidget: "resizes-content",
  themeColor: "#FFF8EE",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        {/* Работает и без заголовков сервера (GitHub Pages). См. src/lib/security.ts */}
        <meta httpEquiv="Content-Security-Policy" content={APP_CSP} />
        <meta name="referrer" content="no-referrer" />
        {/* iOS Safari по-прежнему смотрит на этот тег, чтобы открыть ярлык без адресной строки. */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className="antialiased">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}
