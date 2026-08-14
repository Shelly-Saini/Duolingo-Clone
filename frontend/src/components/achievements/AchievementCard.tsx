import React from "react";
import { Achievement } from "../../types/api";

interface AchievementCardProps {
  achievement: Achievement;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({ achievement }) => {
  const { title, description, is_earned, earned_at } = achievement;

  let borderColor = "var(--border-color)";
  let bgColor = "var(--bg-card)";
  let iconBg = "var(--bg-page)";
  let iconColor = "var(--text-muted)";
  let badgeText = "LOCKED";
  let badgeBg = "#52636d";

  if (is_earned) {
    borderColor = "var(--duo-yellow)";
    bgColor = "var(--bg-card)";
    iconBg = "var(--duo-yellow-light)";
    iconColor = "var(--duo-yellow)";
    badgeText = "EARNED ✓";
    badgeBg = "var(--duo-yellow)";
  }

  return (
    <div
      style={{
        backgroundColor: bgColor,
        borderRadius: "20px",
        border: `2px solid ${borderColor}`,
        boxShadow: is_earned ? "0 4px 0 var(--duo-yellow-shadow)" : "0 4px 0 var(--border-color-dark)",
        padding: "20px",
        display: "flex",
        alignItems: "flex-start",
        gap: "16px",
        opacity: is_earned ? 1 : 0.8,
        position: "relative",
      }}
    >
      {/* Icon Circle */}
      <div
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          backgroundColor: iconBg,
          color: iconColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "28px",
          border: `2px solid ${borderColor}`,
          flexShrink: 0,
        }}
      >
        {is_earned ? "🏆" : "🔒"}
      </div>

      {/* Achievement Content */}
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
          <h3 style={{ fontSize: "17px", fontWeight: 800, color: "var(--text-primary)" }}>
            {title}
          </h3>
          <span
            style={{
              backgroundColor: badgeBg,
              color: is_earned ? "#131f24" : "#ffffff",
              fontSize: "11px",
              fontWeight: 800,
              padding: "2px 8px",
              borderRadius: "10px",
              letterSpacing: "0.5px",
            }}
          >
            {badgeText}
          </span>
        </div>

        <p style={{ fontSize: "14px", color: "var(--text-secondary)", fontWeight: 600, lineHeight: "1.4" }}>
          {description}
        </p>

        {is_earned && earned_at && (
          <div style={{ fontSize: "11px", color: "var(--duo-green)", fontWeight: 700, marginTop: "6px" }}>
            Unlocked on {new Date(earned_at).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
};
