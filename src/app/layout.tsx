import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

// Using the direct imports for GeistSans and GeistMono
// const geistSans = GeistSans; // This line is not strictly necessary if using template literal directly
// const geistMono = GeistMono; // This line is not strictly necessary if using template literal directly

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
    <html lang="en" className="dark"> {/* Force dark theme at HTML level */}
      <body className={`${GeistSans.variable} ${GeistMono.variable} font-sans antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
