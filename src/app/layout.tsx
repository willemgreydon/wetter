import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mitterberger:Lab Weather",
  description: "A glassmorphic weather intelligence app for wetter.mitterbergerlab.at",
  metadataBase: new URL("https://wetter.mitterbergerlab.at")
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="de"><body>{children}</body></html>;
}
