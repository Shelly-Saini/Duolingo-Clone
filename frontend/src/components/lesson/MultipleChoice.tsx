import React from "react";
import { Exercise } from "../../types/api";

interface MultipleChoiceProps {
  exercise: Exercise;
  selectedAnswer: string | null;
  onSelect: (option: string) => void;
  disabled: boolean;
}

export const MultipleChoice: React.FC<MultipleChoiceProps> = ({
  exercise,
  selectedAnswer,
  onSelect,
  disabled,
}) => {
  const options: string[] = exercise.content?.options || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%" }}>
      <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#ffffff", marginBottom: "8px", textAlign: "center" }}>
        {exercise.prompt}
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", width: "100%" }}>
        {options.map((option, idx) => {
          const isSelected = selectedAnswer === option;
          let borderColor = "var(--border-color)";
          let bgColor = "var(--bg-card)";
          let textColor = "#ffffff";
          let shadowColor = "var(--border-color-dark)";

          if (isSelected) {
            borderColor = "var(--duo-blue)";
            bgColor = "var(--duo-blue-light)";
            textColor = "var(--duo-blue)";
            shadowColor = "var(--duo-blue-shadow)";
          }

          return (
            <button
              key={idx}
              disabled={disabled}
              onClick={() => onSelect(option)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                padding: "20px",
                borderRadius: "16px",
                border: `2px solid ${borderColor}`,
                backgroundColor: bgColor,
                color: textColor,
                fontSize: "18px",
                fontWeight: 800,
                boxShadow: `0 4px 0 ${shadowColor}`,
                transition: "all 0.15s ease",
                cursor: disabled ? "not-allowed" : "pointer",
                textAlign: "left",
              }}
            >
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "10px",
                  border: `2px solid ${borderColor}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "14px",
                  fontWeight: 800,
                  backgroundColor: "var(--bg-page)",
                  color: isSelected ? "var(--duo-blue)" : "var(--text-muted)",
                }}
              >
                {idx + 1}
              </div>
              <span style={{ flex: 1, fontSize: "18px", fontWeight: 800, color: textColor }}>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
