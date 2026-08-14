"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { Achievement, UserProfile, AuthUser } from "../../types/api";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { AchievementCard } from "../../components/achievements/AchievementCard";

export default function AchievementsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [achievementsData, profileData] = await Promise.all([
        api.getAchievements(),
        api.getUserProgress("me"),
      ]);
      setAchievements(achievementsData);
      setProfile(profileData);
    } catch (err: any) {
      console.error("Failed to load achievements:", err);
      setError(err.detail || err.message || "Failed to load achievements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, authLoading]);

  const handleRefillHearts = async () => {
    try {
      const res = await api.refillHearts();
      setProfile((prev) => (prev ? { ...prev, hearts: res.hearts } : null));
    } catch (err: any) {
      console.error("Failed to refill hearts:", err);
    }
  };

  const earnedCount = achievements.filter((a) => a.is_earned).length;

  return (
    <AppShell userProfile={profile} authUser={user} onRefillHearts={handleRefillHearts}>
      {/* Header Banner */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
          backgroundColor: "var(--bg-card)",
          padding: "32px",
          borderRadius: "24px",
          border: "2px solid var(--border-color)",
          boxShadow: "0 4px 0 var(--border-color-dark)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <span style={{ fontSize: "56px" }}>🏅</span>
          <div>
            <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--text-primary)" }}>
              Achievements & Badges
            </h1>
            <p style={{ fontSize: "16px", color: "var(--text-secondary)", fontWeight: 600, marginTop: "4px" }}>
              Unlock badges by reaching XP, streak, and lesson completion milestones!
            </p>
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <span style={{ fontSize: "13px", fontWeight: 800, color: "var(--text-secondary)" }}>Unlocked Milestones</span>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--duo-yellow)" }}>
            {earnedCount} / {achievements.length} Badges
          </div>
        </div>
      </div>

      {loading ? (
        <Card style={{ textAlign: "center", padding: "64px" }}>
          <span style={{ fontSize: "48px" }}>⏳</span>
          <h3 style={{ fontSize: "20px", fontWeight: 800, marginTop: "16px", color: "var(--text-primary)" }}>
            Loading Achievements...
          </h3>
        </Card>
      ) : error ? (
        <Card style={{ textAlign: "center", padding: "48px" }}>
          <span style={{ fontSize: "48px" }}>⚠️</span>
          <h3 style={{ fontSize: "22px", fontWeight: 800, marginTop: "16px", color: "var(--duo-red)" }}>
            Unable to load achievements
          </h3>
          <p style={{ fontSize: "15px", color: "var(--text-secondary)", marginTop: "8px", fontWeight: 600 }}>
            {error}
          </p>
          <Button variant="blue" size="md" onClick={loadData} style={{ marginTop: "20px" }}>
            TRY AGAIN
          </Button>
        </Card>
      ) : achievements.length === 0 ? (
        <Card style={{ textAlign: "center", padding: "48px" }}>
          <p style={{ fontWeight: 700, color: "var(--text-secondary)" }}>No achievements available.</p>
        </Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
          {achievements.map((ach) => (
            <AchievementCard key={ach.id} achievement={ach} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
