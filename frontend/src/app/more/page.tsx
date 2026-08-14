"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";
import { UserProfile, AuthUser } from "../../types/api";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { useTheme, ThemeMode } from "../../context/ThemeContext";

export default function MorePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const { theme, setTheme } = useTheme();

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

  const themeOptions: { mode: ThemeMode; label: string; icon: string }[] = [
    { mode: "dark", label: "Dark", icon: "🌙" },
    { mode: "light", label: "Light", icon: "☀️" },
    { mode: "system", label: "System", icon: "🖥" },
  ];

  return (
    <AppShell userProfile={profile} authUser={user}>
      <div style={{ maxWidth: "680px", margin: "0 auto", width: "100%", textAlign: "center", display: "flex", flexDirection: "column", gap: "28px" }}>
        <div style={{ fontSize: "64px" }}>⚙️</div>
        <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--text-primary)" }}>
          Settings & Preferences
        </h1>
        <p style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-secondary)" }}>
          Manage your theme, account options, sound effects, and notifications.
        </p>

        {/* Appearance Theme Selector Card */}
        <Card style={{ padding: "28px", textAlign: "left", display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <h3 style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-primary)" }}>
              Appearance
            </h3>
            <p style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-secondary)", marginTop: "4px" }}>
              Choose your preferred visual theme for the application.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
            {themeOptions.map((opt) => {
              const isSelected = theme === opt.mode;

              return (
                <button
                  key={opt.mode}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setTheme(opt.mode)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    padding: "16px 20px",
                    borderRadius: "16px",
                    fontWeight: 800,
                    fontSize: "15px",
                    backgroundColor: isSelected ? "var(--duo-blue-light)" : "var(--bg-card)",
                    border: isSelected ? "2px solid var(--duo-blue)" : "2px solid var(--border-color)",
                    color: isSelected ? "var(--duo-blue)" : "var(--text-primary)",
                    boxShadow: isSelected ? "0 4px 0 var(--duo-blue-shadow)" : "0 3px 0 var(--border-color-dark)",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span style={{ fontSize: "20px" }}>{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Account Preferences Card */}
        <Card style={{ padding: "28px", textAlign: "left", display: "flex", flexDirection: "column", gap: "16px" }}>
          <h3 style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>
            Account Preferences
          </h3>
          <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
            <span style={{ fontWeight: 800, color: "var(--text-primary)" }}>Account Username</span>
            <span style={{ fontWeight: 700, color: "var(--duo-blue)" }}>{profile?.username || "demo_learner"}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
            <span style={{ fontWeight: 800, color: "var(--text-primary)" }}>Sound Effects</span>
            <span style={{ fontWeight: 700, color: "var(--duo-green)" }}>Enabled ✓</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontWeight: 800, color: "var(--text-primary)" }}>Daily Practice Reminder</span>
            <span style={{ fontWeight: 700, color: "var(--duo-orange)" }}>8:00 PM</span>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
