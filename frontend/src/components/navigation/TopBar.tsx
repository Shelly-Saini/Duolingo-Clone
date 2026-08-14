import React from "react";
import { UserProfile, AuthUser } from "../../types/api";

interface TopBarProps {
  userProfile?: UserProfile | null;
  authUser?: AuthUser | null;
  onRefillHearts?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ userProfile, authUser, onRefillHearts }) => {
  const streak = userProfile?.streak_count ?? 3;
  const xp = userProfile?.xp ?? 540;
  const hearts = userProfile?.hearts ?? 5;
  const gems = userProfile?.gems ?? 500;

  return (
    <header
      style={{
        height: "64px",
        borderBottom: "2px solid var(--border-color)",
        backgroundColor: "var(--bg-page)",
        position: "sticky",
        top: 0,
        zIndex: 90,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
      }}
    >
      {/* Target Language Selection Badge & User Greeting */}
      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "6px 14px",
            borderRadius: "12px",
            border: "2px solid var(--border-color)",
            fontWeight: 800,
            fontSize: "14px",
            backgroundColor: "var(--bg-card)",
            color: "var(--text-primary)",
          }}
        >
          <span style={{ fontSize: "20px" }}>🇰🇷</span>
          <span>Korean</span>
        </div>
        {authUser && (
          <div style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
            Learning as <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{authUser.username}</span>
          </div>
        )}
      </div>

      {/* Top Gamification Counters */}
      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        {/* Streak Counter */}
        <div
          title="Current Daily Streak"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontWeight: 800,
            fontSize: "16px",
            color: "var(--duo-orange)",
          }}
        >
          <span style={{ fontSize: "22px" }}>🔥</span>
          <span>{streak}</span>
        </div>

        {/* XP Total */}
        <div
          title="Total XP Earned"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontWeight: 800,
            fontSize: "16px",
            color: "var(--duo-yellow)",
          }}
        >
          <span style={{ fontSize: "22px" }}>⭐</span>
          <span>{xp} XP</span>
        </div>

        {/* Gems */}
        <div
          title="Gems Balance"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontWeight: 800,
            fontSize: "16px",
            color: "var(--duo-blue)",
          }}
        >
          <span style={{ fontSize: "22px" }}>💎</span>
          <span>{gems}</span>
        </div>

        {/* Hearts Counter */}
        <div
          onClick={onRefillHearts}
          title={hearts < 5 ? "Click to Refill Hearts!" : "Hearts Balance"}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontWeight: 800,
            fontSize: "16px",
            color: "var(--duo-red)",
            cursor: onRefillHearts ? "pointer" : "default",
            padding: "4px 8px",
            borderRadius: "8px",
            backgroundColor: hearts < 5 ? "var(--duo-red-light)" : "transparent",
            transition: "transform 0.15s ease",
          }}
        >
          <span style={{ fontSize: "22px" }}>❤️</span>
          <span>{hearts}</span>
        </div>
      </div>
    </header>
  );
};
