import type { Metadata } from "next";
import { ConnectionsProvider } from "@/context/ConnectionsContext";
import "./globals.css";
import PwaRegister from "@/components/pwa/PwaRegister";
import LegalFooter from "@/components/ui/footer";

export const metadata: Metadata = {
  title: "Nataalmo - peer learning platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ConnectionsProvider>
          {children}
        </ConnectionsProvider>
      </body>
      <PwaRegister />    
    </html>
  );
}