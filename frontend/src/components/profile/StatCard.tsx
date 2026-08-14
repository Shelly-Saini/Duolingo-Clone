import React from "react";

interface StatCardProps {
  icon: string;
  title: string;
  value: string | number;
  color?: string;
  bgColor?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  icon,
  title,
  value,
  color = "var(--text-primary)",
  bgColor = "var(--bg-card)",
}) => {
  return (
    <div
      style={{
        backgroundColor: bgColor,
        borderRadius: "20px",
        border: "2px solid var(--border-color)",
        boxShadow: "0 4px 0 var(--border-color-dark)",
        padding: "20px",
        display: "flex",
        alignItems: "center",
        gap: "16px",
      }}
    >
      <div style={{ fontSize: "36px" }}>{icon}</div>
      <div>
        <div style={{ fontSize: "22px", fontWeight: 800, color: color }}>
          {value}
        </div>
        <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-secondary)" }}>
          {title}
        </div>
      </div>
    </div>
  );
};
