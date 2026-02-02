import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Kids Tutor - Learn & Play!",
  description: "Fun interactive learning for kids - Alphabet, Numbers, Shapes, Colors & Languages!",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎓</text></svg>",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
