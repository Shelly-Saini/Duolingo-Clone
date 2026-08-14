import React from "react";
import { LeaderboardUser } from "../../types/api";

interface LeaderboardRowProps {
  user: LeaderboardUser;
  isCurrentUser?: boolean;
}

export const LeaderboardRow: React.FC<LeaderboardRowProps> = ({ user, isCurrentUser = false }) => {
  const { rank, username, xp, streak_count } = user;

  let rankBadge = `#${rank}`;
  let rankBg = "var(--bg-page)";
  let rankColor = "var(--text-secondary)";

  if (rank === 1) {
    rankBadge = "🥇";
    rankBg = "var(--duo-yellow-light)";
    rankColor = "var(--duo-yellow)";
  } else if (rank === 2) {
    rankBadge = "🥈";
    rankBg = "var(--bg-card-hover)";
    rankColor = "var(--text-secondary)";
  } else if (rank === 3) {
    rankBadge = "🥉";
    rankBg = "var(--duo-orange-light, #2d2218)";
    rankColor = "var(--duo-orange)";
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 20px",
        borderRadius: "16px",
        border: isCurrentUser ? "2px solid var(--duo-blue)" : "2px solid var(--border-color)",
        backgroundColor: isCurrentUser ? "var(--duo-blue-light)" : "var(--bg-card)",
        boxShadow: isCurrentUser ? "0 4px 0 var(--duo-blue-shadow)" : "0 2px 0 var(--border-color-dark)",
        marginBottom: "12px",
        transition: "transform 0.15s ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        {/* Rank Medal / Badge */}
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "12px",
            backgroundColor: rankBg,
            color: rankColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: rank <= 3 ? "24px" : "15px",
            fontWeight: 800,
          }}
        >
          {rankBadge}
        </div>

        {/* Avatar & Username */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              backgroundColor: isCurrentUser ? "var(--duo-green-light)" : "var(--bg-page)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              border: "2px solid var(--border-color)",
            }}
          >
            {isCurrentUser ? "🦉" : "👤"}
          </div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)" }}>
              {username} {isCurrentUser && <span style={{ color: "var(--duo-blue)" }}>(You)</span>}
            </div>
            <div style={{ fontSize: "12px", color: "var(--duo-orange)", fontWeight: 700 }}>
              🔥 {streak_count} day streak
            </div>
          </div>
        </div>
      </div>

      {/* XP Total */}
      <div style={{ fontSize: "18px", fontWeight: 800, color: "var(--duo-yellow-shadow)", display: "flex", alignItems: "center", gap: "6px" }}>
        <span>⭐</span>
        <span>{xp} XP</span>
      </div>
    </div>
  );
};
