import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "green" | "blue" | "outline" | "danger" | "gold";
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "green",
  fullWidth = false,
  size = "md",
  children,
  className = "",
  disabled,
  style,
  ...props
}) => {
  let variantClass = "duo-button-green";
  if (variant === "blue") variantClass = "duo-button-blue";
  else if (variant === "outline") variantClass = "duo-button-outline";
  else if (variant === "danger") variantClass = "duo-button-danger";
  else if (variant === "gold") variantClass = "duo-button-gold";

  const sizeStyles = {
    sm: { padding: "8px 16px", fontSize: "13px", borderRadius: "12px" },
    md: { padding: "12px 24px", fontSize: "15px", borderRadius: "16px" },
    lg: { padding: "16px 32px", fontSize: "17px", borderRadius: "16px" },
  }[size];

  return (
    <button
      disabled={disabled}
      className={`duo-button ${variantClass} ${disabled ? "duo-button-disabled" : ""} ${className}`}
      style={{
        width: fullWidth ? "100%" : "auto",
        ...sizeStyles,
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
};
