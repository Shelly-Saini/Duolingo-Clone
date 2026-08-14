import React from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        className="animate-pop"
        style={{
          backgroundColor: "var(--bg-card)",
          borderRadius: "24px",
          padding: "32px",
          maxWidth: "480px",
          width: "100%",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.4)",
          border: "2px solid var(--border-color)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ fontSize: "24px", fontWeight: "800", marginBottom: "16px", textAlign: "center", color: "var(--text-primary)" }}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
};
