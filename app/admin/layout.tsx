import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import "../globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "Admin 3dino",
  robots: { index: false, follow: false, nocache: true },
};

/** Back-office: its own root layout (French only, never indexed). */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={jakarta.variable}>
      <body className="bg-paper">
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
