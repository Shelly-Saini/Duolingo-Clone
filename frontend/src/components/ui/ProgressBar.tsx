import React from "react";

interface ProgressBarProps {
  progress: number; // 0 to 100
  color?: string;
  height?: number;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = "var(--duo-green)",
  height = 16,
  className = "",
}) => {
  const percentage = Math.min(Math.max(progress, 0), 100);

  return (
    <div
      className={className}
      style={{
        width: "100%",
        height: `${height}px`,
        backgroundColor: "#e5e5e5",
        borderRadius: "9999px",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          width: `${percentage}%`,
          height: "100%",
          backgroundColor: color,
          borderRadius: "9999px",
          transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          position: "relative",
        }}
      >
        {percentage > 5 && (
          <div
            style={{
              position: "absolute",
              top: "3px",
              left: "8px",
              right: "8px",
              height: "4px",
              backgroundColor: "rgba(255, 255, 255, 0.3)",
              borderRadius: "9999px",
            }}
          />
        )}
      </div>
    </div>
  );
};
