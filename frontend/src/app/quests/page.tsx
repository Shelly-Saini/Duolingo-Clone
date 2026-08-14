"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { UserProfile, AuthUser } from "../../types/api";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { ProgressBar } from "../../components/ui/ProgressBar";

export default function QuestsPage() {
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

  const quests = [
    { title: "Earn 50 XP today", current: profile?.daily_xp_earned || 30, total: 50, reward: "💎 20 Gems" },
    { title: "Complete 2 Lessons", current: 1, total: 2, reward: "🔥 Streak Boost" },
    { title: "Score 90% in 1 Lesson", current: 1, total: 1, reward: "🏆 Quest Badge" },
  ];

  return (
    <AppShell userProfile={profile} authUser={user}>
      <div style={{ maxWidth: "680px", margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: "24px" }}>
        <div style={{ textAlign: "center" }}>
          <span style={{ fontSize: "56px" }}>🎯</span>
          <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--text-main)", marginTop: "8px" }}>
            Daily Quests
          </h1>
          <p style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-muted)", marginTop: "4px" }}>
            Complete daily quest challenges to earn extra gems and rewards!
          </p>
        </div>

        {quests.map((quest, idx) => {
          const isComplete = quest.current >= quest.total;
          const progressPercent = Math.min(100, Math.round((quest.current / quest.total) * 100));

          return (
            <Card key={idx} style={{ padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <div>
                  <h3 style={{ fontSize: "18px", fontWeight: 800 }}>{quest.title}</h3>
                  <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--duo-yellow-shadow)" }}>
                    Reward: {quest.reward}
                  </span>
                </div>
                <span style={{ fontSize: "14px", fontWeight: 800, color: isComplete ? "var(--duo-green)" : "var(--text-muted)" }}>
                  {isComplete ? "COMPLETED ✓" : `${quest.current} / ${quest.total}`}
                </span>
              </div>
              <ProgressBar progress={progressPercent} color={isComplete ? "var(--duo-green)" : "var(--duo-yellow)"} height={14} />
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
