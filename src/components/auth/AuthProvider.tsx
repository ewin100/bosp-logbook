"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useEventStore } from "@/store/useEventStore";
import { LoginPage } from "@/components/auth/LoginPage";
import { Header } from "@/components/layout/Header";
import { Loader2 } from "lucide-react";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const _initAuth = useAuthStore((s) => s._initAuth);
  const subscribeToFirestore = useEventStore((s) => s.subscribeToFirestore);

  // Initialize auth listener
  useEffect(() => {
    const unsubscribe = _initAuth();
    return () => unsubscribe();
  }, [_initAuth]);

  // Subscribe to Firestore when user changes
  useEffect(() => {
    if (user) {
      const unsubscribe = subscribeToFirestore(user.uid);
      return () => unsubscribe();
    }
  }, [user, subscribeToFirestore]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Memuat...</p>
        </div>
      </div>
    );
  }

  // Not authenticated — show login page
  if (!user) {
    return <LoginPage />;
  }

  // Authenticated — show app
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="container mx-auto px-4 py-6 max-w-7xl flex-grow w-full">
        {children}
      </main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground bg-white">
        &copy; {new Date().getFullYear()} Edwin Yuniar. All rights reserved.
      </footer>
    </div>
  );
}
