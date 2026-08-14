import React from "react";

interface CardProps {
  children: React.ReactNode;
  interactive?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  interactive = false,
  className = "",
  style,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`duo-card ${interactive ? "duo-card-interactive" : ""} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
};
