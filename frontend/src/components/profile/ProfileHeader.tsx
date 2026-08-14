import React from "react";
import { UserProfile } from "../../types/api";

interface ProfileHeaderProps {
  userProfile: UserProfile;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ userProfile }) => {
  return (
    <div
      style={{
        backgroundColor: "var(--bg-card)",
        borderRadius: "24px",
        border: "2px solid var(--border-color)",
        boxShadow: "0 4px 0 var(--border-color-dark)",
        padding: "32px",
        display: "flex",
        alignItems: "center",
        gap: "24px",
        marginBottom: "28px",
      }}
    >
      <div
        style={{
          width: "90px",
          height: "90px",
          borderRadius: "50%",
          backgroundColor: "var(--duo-green-light)",
          border: "3px solid var(--duo-green)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "48px",
          boxShadow: "0 4px 0 var(--duo-green-shadow)",
        }}
      >
        🦉
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <h1 style={{ fontSize: "28px", fontWeight: 800, color: "var(--text-primary)" }}>
            {userProfile.username}
          </h1>
          <span
            style={{
              backgroundColor: "var(--duo-blue-light)",
              color: "var(--duo-blue)",
              border: "2px solid var(--duo-blue)",
              padding: "4px 12px",
              borderRadius: "12px",
              fontSize: "12px",
              fontWeight: 800,
            }}
          >
            Rank #{userProfile.rank}
          </span>
        </div>

        <p style={{ fontSize: "15px", color: "var(--text-secondary)", fontWeight: 600, marginTop: "4px" }}>
          Korean Learner &bull; Joined August 2026
        </p>
      </div>
    </div>
  );
};
