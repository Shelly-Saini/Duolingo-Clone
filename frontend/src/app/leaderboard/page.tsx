"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { LeaderboardUser, UserProfile, AuthUser } from "../../types/api";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { LeaderboardRow } from "../../components/leaderboard/LeaderboardRow";

export default function LeaderboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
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
      const [leaderboardData, profileData] = await Promise.all([
        api.getLeaderboard(),
        api.getUserProgress("me"),
      ]);
      setLeaderboard(leaderboardData);
      setProfile(profileData);
    } catch (err: any) {
      console.error("Failed to load leaderboard:", err);
      setError(err.detail || err.message || "Failed to load leaderboard.");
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

  const top3 = leaderboard.slice(0, 3);

  return (
    <AppShell userProfile={profile} authUser={user} onRefillHearts={handleRefillHearts}>
      {/* Header Banner */}
      <div
        style={{
          textAlign: "center",
          marginBottom: "32px",
          backgroundColor: "var(--bg-card)",
          padding: "32px",
          borderRadius: "24px",
          border: "2px solid var(--border-color)",
          boxShadow: "0 4px 0 var(--border-color-dark)",
        }}
      >
        <span style={{ fontSize: "56px" }}>🏆</span>
        <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--text-primary)", marginTop: "8px" }}>
          Korean League Leaderboard
        </h1>
        <p style={{ fontSize: "16px", color: "var(--text-secondary)", fontWeight: 600, marginTop: "4px" }}>
          Earn XP by completing Korean lessons to climb the weekly rank ladder!
        </p>
      </div>

      {loading ? (
        <Card style={{ textAlign: "center", padding: "64px" }}>
          <span style={{ fontSize: "48px" }}>⏳</span>
          <h3 style={{ fontSize: "20px", fontWeight: 800, marginTop: "16px", color: "var(--text-primary)" }}>
            Loading Leaderboard...
          </h3>
        </Card>
      ) : error ? (
        <Card style={{ textAlign: "center", padding: "48px" }}>
          <span style={{ fontSize: "48px" }}>⚠️</span>
          <h3 style={{ fontSize: "22px", fontWeight: 800, marginTop: "16px", color: "var(--duo-red)" }}>
            Unable to load leaderboard
          </h3>
          <p style={{ fontSize: "15px", color: "var(--text-secondary)", marginTop: "8px", fontWeight: 600 }}>
            {error}
          </p>
          <Button variant="blue" size="md" onClick={loadData} style={{ marginTop: "20px" }}>
            TRY AGAIN
          </Button>
        </Card>
      ) : leaderboard.length === 0 ? (
        <Card style={{ textAlign: "center", padding: "48px" }}>
          <p style={{ fontWeight: 700, color: "var(--text-secondary)" }}>No leaderboard data available.</p>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          {/* Top 3 Podium Cards */}
          {top3.length >= 3 && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", alignItems: "end" }}>
              {/* #2 Silver Podium Card */}
              <Card style={{ textAlign: "center", padding: "20px", backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
                <span style={{ fontSize: "36px" }}>🥈</span>
                <div style={{ fontSize: "18px", fontWeight: 800, color: "var(--text-primary)", marginTop: "6px" }}>
                  {top3[1].username}
                </div>
                <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--duo-yellow-shadow)", marginTop: "4px" }}>
                  ⭐ {top3[1].xp} XP
                </div>
                <div style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-secondary)", marginTop: "4px" }}>
                  Rank #2
                </div>
              </Card>

              {/* #1 Gold Podium Peak Card */}
              <Card style={{ textAlign: "center", padding: "24px", backgroundColor: "var(--duo-yellow-light)", borderColor: "var(--duo-yellow)", boxShadow: "0 6px 0 var(--duo-yellow-shadow)" }}>
                <span style={{ fontSize: "48px" }}>🥇</span>
                <div style={{ fontSize: "22px", fontWeight: 900, color: "var(--duo-yellow-shadow)", marginTop: "6px" }}>
                  {top3[0].username}
                </div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)", marginTop: "4px" }}>
                  ⭐ {top3[0].xp} XP
                </div>
                <div style={{ fontSize: "13px", fontWeight: 800, color: "var(--duo-yellow-shadow)", marginTop: "4px" }}>
                  League Leader #1
                </div>
              </Card>

              {/* #3 Bronze Podium Card */}
              <Card style={{ textAlign: "center", padding: "20px", backgroundColor: "var(--bg-card)", borderColor: "var(--duo-orange)" }}>
                <span style={{ fontSize: "36px" }}>🥉</span>
                <div style={{ fontSize: "18px", fontWeight: 800, color: "var(--text-primary)", marginTop: "6px" }}>
                  {top3[2].username}
                </div>
                <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--duo-yellow-shadow)", marginTop: "4px" }}>
                  ⭐ {top3[2].xp} XP
                </div>
                <div style={{ fontSize: "12px", fontWeight: 800, color: "var(--duo-orange)", marginTop: "4px" }}>
                  Rank #3
                </div>
              </Card>
            </div>
          )}

          {/* Full Leaderboard Ranking List */}
          <Card>
            <h3 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "20px", color: "var(--text-primary)" }}>
              All Competitors ({leaderboard.length})
            </h3>

            {leaderboard.map((user) => (
              <LeaderboardRow
                key={user.username}
                user={user}
                isCurrentUser={user.username === (profile?.username || "demo_learner")}
              />
            ))}
          </Card>
        </div>
      )}
    </AppShell>
  );
}
