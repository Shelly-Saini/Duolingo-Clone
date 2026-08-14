import React from "react";
import { Exercise } from "../../types/api";

interface WordBankProps {
  exercise: Exercise;
  selectedWords: string[];
  onChange: (words: string[]) => void;
  disabled: boolean;
}

export const WordBank: React.FC<WordBankProps> = ({
  exercise,
  selectedWords,
  onChange,
  disabled,
}) => {
  const wordBank: string[] = exercise.content?.word_bank || [];

  const handleSelect = (word: string, idx: number) => {
    if (disabled) return;
    const wordKey = `${word}_${idx}`;
    if (!selectedWords.includes(wordKey)) {
      onChange([...selectedWords, wordKey]);
    }
  };

  const handleRemove = (wordKey: string) => {
    if (disabled) return;
    onChange(selectedWords.filter((w) => w !== wordKey));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%" }}>
      <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#ffffff", textAlign: "center" }}>
        {exercise.prompt}
      </h2>

      {/* Target Korean Sentence Display Box */}
      {exercise.content?.target_sentence && (
        <div
          style={{
            backgroundColor: "var(--duo-blue-light)",
            padding: "20px",
            borderRadius: "16px",
            border: "2px solid var(--duo-blue)",
            fontSize: "24px",
            fontWeight: 800,
            color: "#ffffff",
            textAlign: "center",
          }}
        >
          🔊 {exercise.content.target_sentence}
        </div>
      )}

      {/* Constructed Sentence Drop Area */}
      <div
        style={{
          minHeight: "76px",
          backgroundColor: "var(--bg-card)",
          border: "2px solid var(--border-color)",
          borderBottom: "3px solid var(--border-color-dark)",
          borderRadius: "16px",
          padding: "14px 18px",
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center",
        }}
      >
        {selectedWords.length === 0 ? (
          <span style={{ color: "var(--text-muted)", fontWeight: 600, fontSize: "15px" }}>
            Tap words below to construct your translation
          </span>
        ) : (
          selectedWords.map((wordKey) => {
            const word = wordKey.split("_")[0];
            return (
              <button
                key={wordKey}
                disabled={disabled}
                onClick={() => handleRemove(wordKey)}
                style={{
                  backgroundColor: "var(--duo-blue-light)",
                  border: "2px solid var(--duo-blue)",
                  color: "var(--duo-blue)",
                  padding: "10px 18px",
                  borderRadius: "12px",
                  fontSize: "17px",
                  fontWeight: 800,
                  boxShadow: "0 3px 0 var(--duo-blue-shadow)",
                  cursor: disabled ? "not-allowed" : "pointer",
                }}
              >
                {word}
              </button>
            );
          })
        )}
      </div>

      {/* Available Word Bank Tokens */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center", marginTop: "12px" }}>
        {wordBank.map((word, idx) => {
          const wordKey = `${word}_${idx}`;
          const isUsed = selectedWords.includes(wordKey);

          return (
            <button
              key={idx}
              disabled={disabled || isUsed}
              onClick={() => handleSelect(word, idx)}
              style={{
                backgroundColor: isUsed ? "var(--bg-page)" : "var(--bg-card)",
                border: isUsed ? "2px solid var(--bg-page)" : "2px solid var(--border-color)",
                color: isUsed ? "transparent" : "#ffffff",
                padding: "12px 20px",
                borderRadius: "12px",
                fontSize: "17px",
                fontWeight: 800,
                boxShadow: isUsed ? "none" : "0 4px 0 var(--border-color-dark)",
                cursor: isUsed || disabled ? "not-allowed" : "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
};
