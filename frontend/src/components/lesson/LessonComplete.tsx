import React from "react";
import { CompleteLessonResponse } from "../../types/api";
import { Button } from "../ui/Button";

interface LessonCompleteProps {
  result: CompleteLessonResponse;
  onContinue: () => void;
}

export const LessonComplete: React.FC<LessonCompleteProps> = ({ result, onContinue }) => {
  const { xp_awarded, total_xp, streak_count, hearts, new_achievements, skill_completed } = result;

  return (
    <div
      className="animate-pop"
      style={{
        maxWidth: "540px",
        width: "100%",
        backgroundColor: "var(--bg-card)",
        borderRadius: "24px",
        border: "2px solid var(--border-color)",
        boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
        padding: "40px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        margin: "0 auto",
      }}
    >
      <div style={{ fontSize: "64px" }}>🎉</div>

      <div>
        <h1 style={{ fontSize: "32px", fontWeight: 800, color: "var(--duo-yellow)" }}>
          LESSON COMPLETE!
        </h1>
        <p style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-muted)", marginTop: "4px" }}>
          You're doing great! Keep practicing your Korean every day.
        </p>
      </div>

      {/* XP Awarded Banner */}
      <div
        style={{
          backgroundColor: "var(--duo-yellow-light)",
          border: "2px solid var(--duo-yellow)",
          borderRadius: "16px",
          padding: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          fontSize: "22px",
          fontWeight: 800,
          color: "var(--duo-yellow)",
        }}
      >
        <span>⭐</span>
        <span>+ {xp_awarded} XP EARNED</span>
      </div>

      {/* Stats Summary Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
        <div style={{ padding: "12px", border: "2px solid var(--border-color)", borderRadius: "14px", backgroundColor: "var(--bg-page)" }}>
          <span style={{ fontSize: "20px" }}>⭐</span>
          <div style={{ fontSize: "18px", fontWeight: 800, color: "#ffffff" }}>{total_xp}</div>
          <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)" }}>Total XP</div>
        </div>

        <div style={{ padding: "12px", border: "2px solid var(--border-color)", borderRadius: "14px", backgroundColor: "var(--bg-page)" }}>
          <span style={{ fontSize: "20px" }}>🔥</span>
          <div style={{ fontSize: "18px", fontWeight: 800, color: "#ffffff" }}>{streak_count}</div>
          <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)" }}>Streak</div>
        </div>

        <div style={{ padding: "12px", border: "2px solid var(--border-color)", borderRadius: "14px", backgroundColor: "var(--bg-page)" }}>
          <span style={{ fontSize: "20px" }}>❤️</span>
          <div style={{ fontSize: "18px", fontWeight: 800, color: "#ffffff" }}>{hearts}</div>
          <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)" }}>Hearts</div>
        </div>
      </div>

      {/* Skill Completed / Achievement Celebrations */}
      {skill_completed && (
        <div
          style={{
            backgroundColor: "var(--duo-green-light)",
            border: "2px solid var(--duo-green)",
            borderRadius: "14px",
            padding: "12px",
            fontSize: "14px",
            fontWeight: 800,
            color: "var(--duo-green-accent)",
          }}
        >
          👑 SKILL COMPLETED! You unlocked the next skill!
        </div>
      )}

      {new_achievements && new_achievements.length > 0 && (
        <div
          style={{
            backgroundColor: "var(--duo-blue-light)",
            border: "2px solid var(--duo-blue)",
            borderRadius: "14px",
            padding: "12px",
            fontSize: "14px",
            fontWeight: 800,
            color: "var(--duo-blue)",
          }}
        >
          🏆 ACHIEVEMENT UNLOCKED: {new_achievements.join(", ")}!
        </div>
      )}

      <Button variant="green" size="lg" fullWidth onClick={onContinue}>
        CONTINUE TO LEARNING PATH
      </Button>
    </div>
  );
};
