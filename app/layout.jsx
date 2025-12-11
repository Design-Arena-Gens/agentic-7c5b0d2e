import "./globals.css";
import { Inter, Press_Start_2P } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter"
});

const pressStart = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-press"
});

export const metadata = {
  title: "Neon Tetris Nexus",
  description: "Immersive next-gen Tetris experience with competitive-ready features."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${pressStart.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
