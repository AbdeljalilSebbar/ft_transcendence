import type { Metadata } from "next";
import { ConnectionsProvider } from "@/context/ConnectionsContext";
import PwaRegister from "@/components/pwa/PwaRegister";
import LegalFooter from "@/components/ui/footer";

export const metadata: Metadata = {
  title: "Nataalmo - Peer Learning & Community Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
          {children}
          <LegalFooter></LegalFooter>
      </body>
    </html>
  );
}