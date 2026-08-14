"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { UserProfile, AuthUser } from "../../types/api";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

export default function PracticePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  // Load user profile when authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      api.getUserProgress("me")
        .then(setProfile)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isAuthenticated, authLoading]);

  if (loading || authLoading) {
    return (
      <AppShell userProfile={profile} authUser={user}>
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p>Loading...</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell userProfile={profile} authUser={user}>
      <div style={{ maxWidth: "680px", margin: "0 auto", width: "100%", textAlign: "center", display: "flex", flexDirection: "column", gap: "24px" }}>
        <div style={{ fontSize: "64px" }}>📣</div>
        <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--text-main)" }}>
          Practice Hub
        </h1>
        <p style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-muted)" }}>
          Keep your Korean skills sharp by practicing past completed lessons!
        </p>

        <Card style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "16px", alignItems: "center" }}>
          <span style={{ fontSize: "40px" }}>🎯</span>
          <h3 style={{ fontSize: "22px", fontWeight: 800 }}>Hangul & Vocabulary Review</h3>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: 600 }}>
            Review completed skills like "Hangul Basics" and "Greetings" to maintain your daily streak!
          </p>
          <Link href="/lesson/1" style={{ width: "100%", maxWidth: "320px" }}>
            <Button variant="green" size="lg" fullWidth>
              PRACTICE LESSON 1 (+0 XP)
            </Button>
          </Link>
        </Card>
      </div>
    </AppShell>
  );
}
