import React from "react";
import { Sidebar } from "../navigation/Sidebar";
import { TopBar } from "../navigation/TopBar";
import { UserProfile, AuthUser } from "../../types/api";

interface AppShellProps {
  userProfile?: UserProfile | null;
  authUser?: AuthUser | null;
  onRefillHearts?: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  userProfile,
  authUser,
  onRefillHearts,
  children,
}) => {
  return (
    <div className="duo-app-container" style={{ minHeight: "100vh", display: "flex", backgroundColor: "var(--bg-page)" }}>
      {/* Persistent Dark Sidebar */}
      <Sidebar />

      {/* Main Content Workspace Column */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <TopBar userProfile={userProfile} authUser={authUser} onRefillHearts={onRefillHearts} />
        
        <main
          style={{
            flex: 1,
            maxWidth: "1080px",
            width: "100%",
            margin: "0 auto",
            padding: "32px 24px 64px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};
