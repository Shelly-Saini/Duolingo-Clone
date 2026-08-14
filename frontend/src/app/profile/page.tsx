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
import { ProgressBar } from "../../components/ui/ProgressBar";
import { ProfileHeader } from "../../components/profile/ProfileHeader";
import { StatCard } from "../../components/profile/StatCard";
import { AchievementCard } from "../../components/achievements/AchievementCard";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getUserProgress("me");
      setProfile(data);
    } catch (err: any) {
      console.error("Failed to load profile:", err);
      setError(err.detail || err.message || "Failed to load user profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadProfile();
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

  return (
    <AppShell userProfile={profile} authUser={user} onRefillHearts={handleRefillHearts}>
      {loading ? (
        <Card style={{ textAlign: "center", padding: "64px" }}>
          <span style={{ fontSize: "48px" }}>👤</span>
          <h3 style={{ fontSize: "20px", fontWeight: 800, marginTop: "16px", color: "var(--text-main)" }}>
            Loading your profile...
          </h3>
        </Card>
      ) : error ? (
        <Card style={{ textAlign: "center", padding: "48px" }}>
          <span style={{ fontSize: "48px" }}>⚠️</span>
          <h3 style={{ fontSize: "22px", fontWeight: 800, marginTop: "16px", color: "var(--duo-red)" }}>
            Unable to load your profile
          </h3>
          <p style={{ fontSize: "15px", color: "var(--text-muted)", marginTop: "8px", fontWeight: 600 }}>
            {error}
          </p>
          <Button variant="blue" size="md" onClick={loadProfile} style={{ marginTop: "20px" }}>
            TRY AGAIN
          </Button>
        </Card>
      ) : profile ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          {/* Header Profile Banner */}
          <ProfileHeader userProfile={profile} />

          {/* Key Statistics Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
            <StatCard icon="🔥" title="Daily Streak" value={`${profile.streak_count} Days`} color="var(--duo-orange)" />
            <StatCard icon="⭐" title="Total XP" value={`${profile.xp} XP`} color="var(--duo-yellow-shadow)" />
            <StatCard icon="💎" title="Gems Balance" value={profile.gems} color="var(--duo-blue)" />
            <StatCard icon="❤️" title="Hearts" value={`${profile.hearts} / 5`} color="var(--duo-red)" />
          </div>

          {/* Progress & Goals Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
            {/* Daily XP Goal */}
            <Card>
              <h3 style={{ fontSize: "18px", fontWeight: 800, marginBottom: "16px", color: "var(--text-main)" }}>
                Daily XP Goal
              </h3>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", fontWeight: 800, marginBottom: "8px" }}>
                <span>Progress</span>
                <span>{profile.daily_xp_earned} / {profile.daily_xp_goal} XP</span>
              </div>
              <ProgressBar
                progress={(profile.daily_xp_earned / profile.daily_xp_goal) * 100}
                color="var(--duo-yellow)"
                height={16}
              />
              <p style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 600, marginTop: "12px" }}>
                {profile.daily_xp_earned >= profile.daily_xp_goal
                  ? "🎉 Daily goal reached! Excellent work!"
                  : `Earn ${profile.daily_xp_goal - profile.daily_xp_earned} more XP today to hit your goal.`}
              </p>
            </Card>

            {/* Course Progress Summary */}
            <Card>
              <h3 style={{ fontSize: "18px", fontWeight: 800, marginBottom: "16px", color: "var(--text-main)" }}>
                Course Progression
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div style={{ padding: "16px", border: "2px solid var(--border-color)", borderRadius: "16px", textAlign: "center" }}>
                  <span style={{ fontSize: "24px" }}>🎓</span>
                  <div style={{ fontSize: "20px", fontWeight: 800, marginTop: "4px" }}>{profile.completed_skills}</div>
                  <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-muted)" }}>Skills Completed</div>
                </div>
                <div style={{ padding: "16px", border: "2px solid var(--border-color)", borderRadius: "16px", textAlign: "center" }}>
                  <span style={{ fontSize: "24px" }}>📖</span>
                  <div style={{ fontSize: "20px", fontWeight: 800, marginTop: "4px" }}>{profile.completed_lessons}</div>
                  <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-muted)" }}>Lessons Completed</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Earned Achievements Overview */}
          <Card>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <div>
                <h3 style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-main)" }}>
                  Earned Achievements ({profile.earned_achievements.length})
                </h3>
                <p style={{ fontSize: "14px", color: "var(--text-muted)", fontWeight: 600 }}>
                  Milestones unlocked on your Korean learning journey
                </p>
              </div>
              <Link href="/achievements">
                <Button variant="outline" size="sm">
                  VIEW ALL ACHIEVEMENTS
                </Button>
              </Link>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
              {profile.earned_achievements.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontWeight: 600 }}>You haven't earned any achievements yet.</p>
              ) : (
                profile.earned_achievements.map((ach) => (
                  <AchievementCard key={ach.id} achievement={ach} />
                ))
              )}
            </div>
          </Card>

          {/* Leaderboard CTA Card */}
          <Card style={{ backgroundColor: "var(--duo-blue-light)", borderColor: "var(--duo-blue)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--duo-blue)", textTransform: "uppercase", letterSpacing: "1px" }}>
                  Weekly League
                </span>
                <h3 style={{ fontSize: "20px", fontWeight: 800, color: "var(--duo-blue-shadow)", marginTop: "2px" }}>
                  Currently Rank #{profile.rank} on Leaderboard!
                </h3>
              </div>
              <Link href="/leaderboard">
                <Button variant="blue" size="md">
                  VIEW LEADERBOARD
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      ) : null}
    </AppShell>
  );
}
