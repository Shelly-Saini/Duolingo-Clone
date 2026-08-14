"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { UserProfile, AuthUser } from "../../types/api";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

export default function ShopPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      api.getUserProgress("me").then(setProfile).catch(console.error);
    }
  }, [isAuthenticated, authLoading]);

  const handleRefill = async () => {
    try {
      const res = await api.refillHearts();
      setProfile((prev) => (prev ? { ...prev, hearts: res.hearts } : null));
    } catch (err) {
      console.error("Failed to refill:", err);
    }
  };

  return (
    <AppShell userProfile={profile} authUser={user} onRefillHearts={handleRefill}>
      <div style={{ maxWidth: "680px", margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: "24px" }}>
        <div style={{ textAlign: "center" }}>
          <span style={{ fontSize: "56px" }}>🛍</span>
          <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--text-main)", marginTop: "8px" }}>
            Duolingo Gem Shop
          </h1>
          <p style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-muted)", marginTop: "4px" }}>
            Spend your earned gems on heart refills and power-ups!
          </p>
        </div>

        {/* Heart Refill Shop Card */}
        <Card style={{ padding: "24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <span style={{ fontSize: "40px" }}>❤️</span>
            <div>
              <h3 style={{ fontSize: "20px", fontWeight: 800 }}>Heart Refill</h3>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 600 }}>
                Full health refill back to 5 hearts!
              </p>
            </div>
          </div>
          <Button variant="danger" size="md" onClick={handleRefill} disabled={(profile?.hearts ?? 5) >= 5}>
            {(profile?.hearts ?? 5) >= 5 ? "FULL (5/5)" : "REFILL (FREE)"}
          </Button>
        </Card>

        {/* Streak Freeze Card */}
        <Card style={{ padding: "24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <span style={{ fontSize: "40px" }}>🧊</span>
            <div>
              <h3 style={{ fontSize: "20px", fontWeight: 800 }}>Streak Freeze</h3>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 600 }}>
                Protect your streak if you miss a day of practice.
              </p>
            </div>
          </div>
          <Button variant="blue" size="md" disabled>
            200 GEMS
          </Button>
        </Card>
      </div>
    </AppShell>
  );
}
