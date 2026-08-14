import React from "react";
import { Button } from "../ui/Button";

interface FeedbackBarProps {
  status: "correct" | "incorrect" | "out_of_hearts";
  message?: string;
  correctAnswer?: string;
  onContinue: () => void;
}

export const FeedbackBar: React.FC<FeedbackBarProps> = ({
  status,
  message,
  correctAnswer,
  onContinue,
}) => {
  let bgColor = "var(--duo-green-light)";
  let textColor = "#58cc02";
  let icon = "✔";
  let title = "Nicely done!";
  let buttonVariant: "green" | "danger" | "blue" = "green";
  let buttonText = "CONTINUE";

  if (status === "incorrect") {
    bgColor = "var(--duo-red-light)";
    textColor = "#ff4b4b";
    icon = "✖";
    title = "Not quite right";
    buttonVariant = "danger";
    buttonText = "GOT IT";
  } else if (status === "out_of_hearts") {
    bgColor = "var(--duo-red-light)";
    textColor = "#ff4b4b";
    icon = "💔";
    title = "Out of Hearts!";
    buttonVariant = "danger";
    buttonText = "REFILL HEARTS";
  }

  return (
    <div
      className="animate-slide-up"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: bgColor,
        borderTop: "2px solid var(--border-color)",
        padding: "24px 32px",
        zIndex: 500,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: "720px",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "50%",
              backgroundColor: "var(--bg-card)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "26px",
              color: textColor,
              fontWeight: 800,
              boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              border: `2px solid ${textColor}`,
            }}
          >
            {icon}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontSize: "22px", fontWeight: 800, color: textColor }}>
              {title}
            </span>
            {message && (
              <span style={{ fontSize: "15px", fontWeight: 600, color: "#ffffff" }}>
                {message}
              </span>
            )}
            {correctAnswer && (
              <span style={{ fontSize: "15px", fontWeight: 800, color: "#ff4b4b" }}>
                Correct Answer: {correctAnswer}
              </span>
            )}
          </div>
        </div>

        <Button variant={buttonVariant} size="lg" onClick={onContinue}>
          {buttonText}
        </Button>
      </div>
    </div>
  );
};
