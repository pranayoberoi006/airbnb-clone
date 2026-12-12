import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import ComingSoonModal from "@/components/ComingSoonModal";
import MobileBottomNav from "@/components/MobileBottomNav";
import { AirbnbProvider } from "@/context/AirbnbContext";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Airbnb | Holiday rentals, cabins, beach houses & more",
  description:
    "Find holiday rentals, cabins, beach houses, unique homes and experiences around the world.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-[#222222] selection:bg-[#FF385C]/15 selection:text-[#222222]">
        <AirbnbProvider>
          {children}
          <MobileBottomNav />
          <ComingSoonModal />
          <Toaster
            position="bottom-left"
            toastOptions={{
              style: {
                borderRadius: "12px",
                border: "1px solid #DDDDDD",
                color: "#222222",
                fontSize: "14px",
              },
            }}
          />
        </AirbnbProvider>
      </body>
    </html>
  );
}
