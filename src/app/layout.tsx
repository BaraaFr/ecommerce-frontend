import "./globals.css";
import React from "react";
import { Providers } from "../components/Providers";
import { Toaster } from "@/components/ui/toast";

async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Toaster />
          {children}
        </Providers>
      </body>
    </html>
  );
}

export default RootLayout;
