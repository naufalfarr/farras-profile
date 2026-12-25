"use client";

import dynamic from "next/dynamic";
import { AuditProvider } from "@/components/audit/AuditContext";

const NextThemeProvider = dynamic(
  () => import("next-themes").then((mod) => mod.ThemeProvider),
  {
    ssr: false,
  }
);

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <NextThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <AuditProvider>{children}</AuditProvider>
    </NextThemeProvider>
  );
};
