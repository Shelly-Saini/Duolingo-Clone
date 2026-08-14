import React from "react";
import { Exercise } from "../../types/api";

interface FillInBlankProps {
  exercise: Exercise;
  userAnswer: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

export const FillInBlank: React.FC<FillInBlankProps> = ({
  exercise,
  userAnswer,
  onChange,
  disabled,
}) => {
  const sentence = exercise.content?.sentence_with_blank || exercise.prompt;
  const hint = exercise.content?.hint;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%", alignItems: "center" }}>
      <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#ffffff", textAlign: "center" }}>
        {exercise.prompt}
      </h2>

      {/* Sentence Box with Blank */}
      <div
        style={{
          backgroundColor: "var(--bg-card)",
          padding: "24px",
          borderRadius: "20px",
          border: "2px solid var(--border-color)",
          boxShadow: "0 4px 0 var(--border-color-dark)",
          width: "100%",
          textAlign: "center",
          fontSize: "24px",
          fontWeight: 800,
          color: "#ffffff",
        }}
      >
        {sentence}
        {hint && (
          <div style={{ fontSize: "15px", color: "var(--duo-blue)", fontWeight: 700, marginTop: "10px" }}>
            💡 Hint: {hint}
          </div>
        )}
      </div>

      {/* Blank Answer Input */}
      <div style={{ width: "100%", maxWidth: "440px" }}>
        <input
          type="text"
          disabled={disabled}
          value={userAnswer}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Fill in the missing blank..."
          style={{
            width: "100%",
            padding: "18px 22px",
            fontSize: "20px",
            fontWeight: 800,
            borderRadius: "16px",
            border: "2px solid var(--duo-blue)",
            backgroundColor: "var(--bg-card)",
            color: "#ffffff",
            outline: "none",
            boxShadow: "0 4px 0 var(--duo-blue-shadow)",
            textAlign: "center",
          }}
        />
      </div>
    </div>
  );
};
