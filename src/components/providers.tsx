"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/components/theme-provider";
import { InteractionSounds } from "@/components/interaction-sounds";
export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }));
  return <ThemeProvider>
    <SessionProvider>
      <QueryClientProvider client={client}>
        {children}
        <InteractionSounds />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4500,
            style: {
              background: "var(--color-base-100)",
              border: "1px solid var(--color-base-300)",
              borderRadius: "14px",
              color: "var(--color-base-content)",
              fontWeight: 600,
              padding: "12px 16px",
              boxShadow: "0 16px 40px rgb(0 0 0 / 0.12)"
            },
            success: {
              duration: 4500,
              iconTheme: { primary: "var(--color-success)", secondary: "var(--color-base-100)" }
            },
            error: {
              duration: 5000,
              iconTheme: { primary: "var(--color-error)", secondary: "var(--color-base-100)" }
            }
          }}
        />
      </QueryClientProvider>
    </SessionProvider>
  </ThemeProvider>;
}
