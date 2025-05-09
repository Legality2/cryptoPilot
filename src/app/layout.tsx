import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
// import { GeistMono } from 'geist/font/mono'; // This line caused a "Module not found" error
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

// Using the direct imports for GeistSans
// const geistSans = GeistSans; // This line is not strictly necessary if using template literal directly

export const metadata: Metadata = {
  title: 'CryptoPilot',
  description: 'AI-Powered Simulated Crypto Trading',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
    <html>
      <body className={`${GeistSans.variable} font-sans antialiased`}> {/* Removed GeistMono.variable */}
        {children}
        <Toaster />
      </body>
    </html>
    </>
  );
}
