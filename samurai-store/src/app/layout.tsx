import { Suspense, use } from 'react';

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// ↓ 追加 202611　　エイリアス＝srcフォルダ
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getAuthUser } from './lib/auth';
import { userAgent } from 'next/server';
import { CartProvider } from '@/hooks/useCart';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SAMURAI Store",
  description: "最新のトレンドとテクノロジーを取り入れたアイテムをお届けします。",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getAuthUser();
  console.log('layout.tsx: ', user);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"
      >
        <CartProvider>
          <Suspense fallback={null}>
            <Header user={user} />
          </Suspense>
          {children}
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
