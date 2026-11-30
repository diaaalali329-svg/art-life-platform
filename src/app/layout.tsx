import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
});

export const metadata: Metadata = {
  title: "آرت لايف | ART LIFE — الاستوديو الرقمي ومعرض الأعمال",
  description: "الموقع الرسمي لشركة آرت لايف: مساحة النشر الحر ومعرض الأعمال الرقمية.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={ibmArabic.variable}>
      <body className="font-sans min-h-screen antialiased selection:bg-copper selection:text-paper">
        {children}
      </body>
    </html>
  );
}
