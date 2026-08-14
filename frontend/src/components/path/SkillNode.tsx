import React from "react";
import { SkillPath } from "../../types/api";

interface SkillNodeProps {
  skill: SkillPath;
  index: number;
  onClick?: (skill: SkillPath) => void;
}

export const SkillNode: React.FC<SkillNodeProps> = ({ skill, index, onClick }) => {
  const { status, title, lessons_completed, total_lessons, crown_level } = skill;

  // S-Curve horizontal offset pattern (-40px, 0px, +40px, 0px, -40px...)
  const xOffset = Math.sin((index * Math.PI) / 2) * 40;

  let nodeBg = "var(--duo-green)";
  let nodeShadow = "var(--duo-green-shadow)";
  let iconContent = "⭐";
  let statusBadge = `${lessons_completed}/${total_lessons}`;
  let isActiveLesson = false;

  if (status === "COMPLETED") {
    nodeBg = "var(--duo-yellow)";
    nodeShadow = "var(--duo-yellow-shadow)";
    iconContent = "👑";
    statusBadge = `Crown ${crown_level || 1}`;
  } else if (status === "IN_PROGRESS") {
    nodeBg = "var(--duo-green)";
    nodeShadow = "var(--duo-green-shadow)";
    iconContent = "⚡";
    statusBadge = "CONTINUE";
    isActiveLesson = true;
  } else if (status === "AVAILABLE") {
    nodeBg = "var(--duo-green)";
    nodeShadow = "var(--duo-green-shadow)";
    iconContent = "START";
    statusBadge = "START";
    isActiveLesson = true;
  } else if (status === "LOCKED") {
    nodeBg = "var(--border-color)";
    nodeShadow = "var(--border-color-dark)";
    iconContent = "🔒";
    statusBadge = "Locked";
  }

  const isClickable = status !== "LOCKED";
  const progressPercent = total_lessons > 0 ? (lessons_completed / total_lessons) * 100 : 0;
  const nodeSize = isActiveLesson ? 82 : 72;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateX(${xOffset}px)`,
        margin: "12px 0",
        position: "relative",
        zIndex: 2,
      }}
    >
      {/* Speech Bubble Banner for Active Lesson */}
      {isActiveLesson && (
        <div
          className="animate-pop"
          style={{
            position: "absolute",
            top: "-36px",
            backgroundColor: "var(--duo-green)",
            color: "#ffffff",
            padding: "4px 12px",
            borderRadius: "12px",
            fontSize: "12px",
            fontWeight: 800,
            boxShadow: "0 3px 0 var(--duo-green-shadow)",
            zIndex: 10,
            whiteSpace: "nowrap",
          }}
        >
          START HERE!
        </div>
      )}

      {/* Node Ring & Click Area */}
      <div
        onClick={() => onClick && onClick(skill)}
        style={{
          width: `${nodeSize + 16}px`,
          height: `${nodeSize + 16}px`,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: isClickable ? "pointer" : "not-allowed",
        }}
      >
        {/* SVG Circular Progress Track */}
        <svg width={nodeSize + 16} height={nodeSize + 16} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle
            cx={(nodeSize + 16) / 2}
            cy={(nodeSize + 16) / 2}
            r={nodeSize / 2}
            stroke="var(--border-color)"
            strokeWidth="6"
            fill="none"
          />
          {progressPercent > 0 && (
            <circle
              cx={(nodeSize + 16) / 2}
              cy={(nodeSize + 16) / 2}
              r={nodeSize / 2}
              stroke={status === "COMPLETED" ? "var(--duo-yellow)" : "var(--duo-green)"}
              strokeWidth="6"
              fill="none"
              strokeDasharray={2 * Math.PI * (nodeSize / 2)}
              strokeDashoffset={(2 * Math.PI * (nodeSize / 2)) * (1 - progressPercent / 100)}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 0.4s ease" }}
            />
          )}
        </svg>

        {/* Inner Node Circle */}
        <div
          className={isClickable ? "duo-card-interactive" : ""}
          style={{
            width: `${nodeSize}px`,
            height: `${nodeSize}px`,
            borderRadius: "50%",
            backgroundColor: nodeBg,
            boxShadow: `0 6px 0 ${nodeShadow}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: iconContent === "START" || iconContent === "CONTINUE" ? "13px" : "28px",
            fontWeight: 800,
            color: status === "COMPLETED" ? "#131f24" : "#ffffff",
            userSelect: "none",
            transition: "transform 0.15s ease",
          }}
        >
          {iconContent}
        </div>

        {/* Floating Active Badge */}
        <div
          style={{
            position: "absolute",
            bottom: "-6px",
            backgroundColor: status === "LOCKED" ? "#37464f" : status === "COMPLETED" ? "var(--duo-yellow)" : "var(--duo-green)",
            color: status === "COMPLETED" ? "#131f24" : "#ffffff",
            border: "2px solid var(--bg-page)",
            padding: "2px 8px",
            borderRadius: "10px",
            fontSize: "10px",
            fontWeight: 800,
            whiteSpace: "nowrap",
            boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          {statusBadge}
        </div>
      </div>

      {/* Skill Title Label */}
      <span
        style={{
          fontSize: "13px",
          fontWeight: 700,
          marginTop: "8px",
          color: status === "LOCKED" ? "var(--text-muted)" : "#ffffff",
          textAlign: "center",
          maxWidth: "130px",
          lineHeight: "1.2",
        }}
      >
        {title}
      </span>
    </div>
  );
};
