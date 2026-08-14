import React from "react";
import { UnitPath } from "../../types/api";
import { ProgressBar } from "../ui/ProgressBar";

interface UnitHeaderProps {
  unit: UnitPath;
}

export const UnitHeader: React.FC<UnitHeaderProps> = ({ unit }) => {
  const { order_index, title, description, color, skills } = unit;

  const totalSkills = skills.length;
  const completedSkills = skills.filter((s) => s.status === "COMPLETED").length;
  const unitProgress = totalSkills > 0 ? Math.round((completedSkills / totalSkills) * 100) : 0;
  const unitBg = color || "var(--duo-green)";

  return (
    <div
      style={{
        backgroundColor: unitBg,
        color: "#ffffff",
        padding: "16px 20px",
        borderRadius: "16px",
        boxShadow: "0 4px 0 rgba(0,0,0,0.2)",
        marginBottom: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span style={{ textTransform: "uppercase", fontSize: "11px", fontWeight: 800, letterSpacing: "1px", opacity: 0.9 }}>
            SECTION {order_index} &bull; UNIT {order_index}
          </span>
          <h2 style={{ fontSize: "20px", fontWeight: 800, marginTop: "1px", lineHeight: "1.2" }}>
            {title}
          </h2>
        </div>
        <div style={{ fontSize: "12px", fontWeight: 800, backgroundColor: "rgba(0,0,0,0.2)", padding: "4px 10px", borderRadius: "10px" }}>
          {completedSkills} / {totalSkills} Skills
        </div>
      </div>

      {description && (
        <p style={{ fontSize: "13px", fontWeight: 600, opacity: 0.95 }}>
          {description}
        </p>
      )}

      <ProgressBar progress={unitProgress} color="#ffffff" height={8} />
    </div>
  );
};
