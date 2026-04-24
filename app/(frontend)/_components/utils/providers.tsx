"use client";

import { AuthProvider } from "./context/auth";
import { ThemeProvider } from "./context/theme";
import { ToastProvider } from "./toast/toast";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>{children}</AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
