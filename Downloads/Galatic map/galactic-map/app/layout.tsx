import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Galactic Map — On-Chain Universe Visualizer",
  description: "Visualize your multichain on-chain activity as a 3D galactic map",
  openGraph: {
    title: "Galactic Map",
    description: "Your on-chain activity, visualized as a galaxy",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
