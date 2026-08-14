import React from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";

interface OutOfHeartsModalProps {
  isOpen: boolean;
  onRefill: () => void;
  onExit: () => void;
}

export const OutOfHeartsModal: React.FC<OutOfHeartsModalProps> = ({
  isOpen,
  onRefill,
  onExit,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onExit} title="Out of Hearts!">
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "20px" }}>
        <div
          style={{
            fontSize: "64px",
            width: "110px",
            height: "110px",
            borderRadius: "50%",
            backgroundColor: "var(--duo-red-light)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto",
            border: "3px solid var(--duo-red)",
          }}
        >
          💔
        </div>

        <p style={{ fontSize: "16px", color: "var(--text-main)", fontWeight: 700 }}>
          You need hearts to continue practicing lessons! Refill your hearts to maximum (5) or practice to earn more.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
          <Button variant="green" size="lg" fullWidth onClick={onRefill}>
            REFILL HEARTS (FREE)
          </Button>
          <Button variant="outline" size="md" fullWidth onClick={onExit}>
            EXIT LESSON
          </Button>
        </div>
      </div>
    </Modal>
  );
};
