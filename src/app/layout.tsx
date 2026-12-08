import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { PwaRegistration } from "@/components/pwa-registration";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GoDropa — We Go Drop Am",
  description: "Convenient, reliable courier delivery for your everyday needs.",
  appleWebApp: {
    capable: true,
    title: "GoDropa",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/godropa-icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#FF5A00",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PwaRegistration />
        {children}
      </body>
    </html>
  );
}
