import React, { useState, useEffect } from "react";
import { Exercise } from "../../types/api";

interface PairItem {
  left: string;
  right: string;
}

interface MatchPairsProps {
  exercise: Exercise;
  pairsMatched: PairItem[];
  onUpdatePairs: (matched: PairItem[]) => void;
  disabled: boolean;
}

export const MatchPairs: React.FC<MatchPairsProps> = ({
  exercise,
  pairsMatched,
  onUpdatePairs,
  disabled,
}) => {
  const originalPairs: PairItem[] = exercise.content?.pairs || [];

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [rightItemsShuffled, setRightItemsShuffled] = useState<string[]>([]);

  useEffect(() => {
    // Shuffle right column items deterministically on initial load
    const rightList = originalPairs.map((p) => p.right);
    setRightItemsShuffled([...rightList].sort(() => 0.5 - Math.random()));
  }, [exercise.id]);

  const isLeftMatched = (left: string) => pairsMatched.some((p) => p.left === left);
  const isRightMatched = (right: string) => pairsMatched.some((p) => p.right === right);

  const handleLeftClick = (left: string) => {
    if (disabled || isLeftMatched(left)) return;
    if (selectedRight) {
      // Pair with right
      const newMatched = [...pairsMatched, { left, right: selectedRight }];
      onUpdatePairs(newMatched);
      setSelectedLeft(null);
      setSelectedRight(null);
    } else {
      setSelectedLeft(left);
    }
  };

  const handleRightClick = (right: string) => {
    if (disabled || isRightMatched(right)) return;
    if (selectedLeft) {
      // Pair with left
      const newMatched = [...pairsMatched, { left: selectedLeft, right }];
      onUpdatePairs(newMatched);
      setSelectedLeft(null);
      setSelectedRight(null);
    } else {
      setSelectedRight(right);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%" }}>
      <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#ffffff", textAlign: "center" }}>
        {exercise.prompt}
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", width: "100%" }}>
        {/* Left Column Items (Korean) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {originalPairs.map((pair, idx) => {
            const isMatched = isLeftMatched(pair.left);
            const isSelected = selectedLeft === pair.left;

            let bgColor = "var(--bg-card)";
            let borderColor = "var(--border-color)";
            let textColor = "#ffffff";
            let shadowColor = "var(--border-color-dark)";

            if (isMatched) {
              bgColor = "var(--duo-green-light)";
              borderColor = "var(--duo-green)";
              textColor = "var(--duo-green-accent)";
              shadowColor = "var(--duo-green-shadow)";
            } else if (isSelected) {
              bgColor = "var(--duo-blue-light)";
              borderColor = "var(--duo-blue)";
              textColor = "var(--duo-blue)";
              shadowColor = "var(--duo-blue-shadow)";
            }

            return (
              <button
                key={idx}
                disabled={disabled || isMatched}
                onClick={() => handleLeftClick(pair.left)}
                style={{
                  padding: "18px 20px",
                  borderRadius: "16px",
                  border: `2px solid ${borderColor}`,
                  backgroundColor: bgColor,
                  color: textColor,
                  fontSize: "18px",
                  fontWeight: 800,
                  boxShadow: `0 4px 0 ${shadowColor}`,
                  cursor: isMatched || disabled ? "not-allowed" : "pointer",
                  transition: "all 0.15s ease",
                  textAlign: "center",
                }}
              >
                {pair.left} {isMatched && "✓"}
              </button>
            );
          })}
        </div>

        {/* Right Column Items (English) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {rightItemsShuffled.map((rightItem, idx) => {
            const isMatched = isRightMatched(rightItem);
            const isSelected = selectedRight === rightItem;

            let bgColor = "var(--bg-card)";
            let borderColor = "var(--border-color)";
            let textColor = "#ffffff";
            let shadowColor = "var(--border-color-dark)";

            if (isMatched) {
              bgColor = "var(--duo-green-light)";
              borderColor = "var(--duo-green)";
              textColor = "var(--duo-green-accent)";
              shadowColor = "var(--duo-green-shadow)";
            } else if (isSelected) {
              bgColor = "var(--duo-blue-light)";
              borderColor = "var(--duo-blue)";
              textColor = "var(--duo-blue)";
              shadowColor = "var(--duo-blue-shadow)";
            }

            return (
              <button
                key={idx}
                disabled={disabled || isMatched}
                onClick={() => handleRightClick(rightItem)}
                style={{
                  padding: "18px 20px",
                  borderRadius: "16px",
                  border: `2px solid ${borderColor}`,
                  backgroundColor: bgColor,
                  color: textColor,
                  fontSize: "18px",
                  fontWeight: 800,
                  boxShadow: `0 4px 0 ${shadowColor}`,
                  cursor: isMatched || disabled ? "not-allowed" : "pointer",
                  transition: "all 0.15s ease",
                  textAlign: "center",
                }}
              >
                {rightItem} {isMatched && "✓"}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
