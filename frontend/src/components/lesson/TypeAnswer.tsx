import React from "react";
import { Exercise } from "../../types/api";

interface TypeAnswerProps {
  exercise: Exercise;
  userAnswer: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
}

export const TypeAnswer: React.FC<TypeAnswerProps> = ({
  exercise,
  userAnswer,
  onChange,
  onSubmit,
  disabled,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && userAnswer.trim() && !disabled) {
      onSubmit();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%", alignItems: "center" }}>
      <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#ffffff", textAlign: "center" }}>
        {exercise.prompt}
      </h2>

      <div style={{ width: "100%", maxWidth: "560px" }}>
        <input
          type="text"
          disabled={disabled}
          value={userAnswer}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your answer in English..."
          autoFocus
          style={{
            width: "100%",
            padding: "20px 24px",
            fontSize: "20px",
            fontWeight: 800,
            borderRadius: "16px",
            border: "2px solid var(--duo-blue)",
            backgroundColor: "var(--bg-card)",
            color: "#ffffff",
            outline: "none",
            boxShadow: "0 4px 0 var(--duo-blue-shadow)",
            transition: "border-color 0.15s ease",
          }}
        />
        <div style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 700, marginTop: "10px", textAlign: "right" }}>
          Press Enter ↵ to submit
        </div>
      </div>
    </div>
  );
};
