import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import React from "react";
import "./globals.css";
import ThemeProviderWrapper from "../providers/ThemeProviderWrapper";
import ToastProvider from "../providers/ToastProvider";
import { ServiceProvider } from "../core/di/ServiceProvider";
import { AuthProvider } from "../providers/AuthProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lynxus Task — Collaborative Project & AI Workspace",
  description: "Modern project, task, and team collaboration platform with built-in Lynxus AI Copilot.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProviderWrapper>
          <ServiceProvider>
            <AuthProvider>
              {children}
              <ToastProvider />
            </AuthProvider>
          </ServiceProvider>
        </ThemeProviderWrapper>
      </body>
    </html>
  );
}
