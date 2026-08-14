import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navItems = [
    { href: "/", label: "LEARN", icon: "🏠" },
    { href: "/practice", label: "PRACTICE", icon: "🏋" },
    { href: "/leaderboard", label: "LEADERBOARDS", icon: "🏆" },
    { href: "/quests", label: "QUESTS", icon: "🎯" },
    { href: "/shop", label: "SHOP", icon: "🛍" },
    { href: "/profile", label: "PROFILE", icon: "👤" },
    { href: "/more", label: "MORE", icon: "•••" },
  ];

  return (
    <aside
      className="duo-sidebar"
      style={{
        width: "280px",
        minHeight: "100vh",
        borderRight: "2px solid var(--border-color)",
        backgroundColor: "#131f24",
        padding: "28px 20px",
        display: "flex",
        flexDirection: "column",
        gap: "28px",
        position: "sticky",
        top: 0,
        alignSelf: "flex-start",
        flexShrink: 0,
      }}
    >
      {/* Duolingo Wordmark Logo Treatment */}
      <Link href="/" style={{ padding: "0 12px", display: "inline-block" }}>
        <span
          style={{
            fontSize: "30px",
            fontWeight: 900,
            color: "var(--duo-green)",
            letterSpacing: "-1px",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          duolingo
        </span>
      </Link>

      {/* Persistent Left Navigation List */}
      <nav style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === "/leaderboard" && pathname.startsWith("/leaderboard")) ||
            (item.href === "/profile" && pathname.startsWith("/profile"));

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                padding: "12px 18px",
                borderRadius: "16px",
                fontWeight: 800,
                fontSize: "15px",
                letterSpacing: "0.8px",
                color: isActive ? "var(--duo-blue)" : "var(--text-muted)",
                backgroundColor: isActive ? "#202f36" : "transparent",
                border: isActive ? "2px solid var(--duo-blue)" : "2px solid transparent",
                transition: "all 0.15s ease",
              }}
            >
              <span style={{ fontSize: "22px" }}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile Menu - Bottom of Sidebar */}
      <div style={{ marginTop: "auto", borderTop: "2px solid var(--border-color)", paddingTop: "16px" }}>
        {user ? (
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px",
                borderRadius: "12px",
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                fontSize: "14px",
                color: "var(--text-primary)",
                fontWeight: 600,
                transition: "background-color 0.2s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  backgroundColor: "var(--duo-green)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  fontWeight: 700,
                }}
              >
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
                <div style={{ fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {user.username}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Account</div>
              </div>
              <span style={{ fontSize: "16px" }}>⋮</span>
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div
                style={{
                  position: "absolute",
                  bottom: "100%",
                  left: 0,
                  right: 0,
                  marginBottom: "8px",
                  backgroundColor: "var(--bg-card)",
                  border: "2px solid var(--border-color)",
                  borderRadius: "12px",
                  overflow: "hidden",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                }}
              >
                <Link
                  href="/profile"
                  onClick={() => setShowUserMenu(false)}
                  style={{
                    display: "block",
                    padding: "12px 16px",
                    fontSize: "14px",
                    color: "var(--text-primary)",
                    textDecoration: "none",
                    borderBottom: "1px solid var(--border-color)",
                    transition: "background-color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--bg-secondary)")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  👤 Profile
                </Link>
                <button
                  onClick={async () => {
                    setShowUserMenu(false);
                    await logout();
                    router.push("/login");
                  }}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    fontSize: "14px",
                    color: "var(--text-primary)",
                    backgroundColor: "transparent",
                    border: "none",
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "background-color 0.2s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--bg-secondary)")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  🚪 Log Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "12px 16px",
              borderRadius: "12px",
              backgroundColor: "var(--duo-green)",
              color: "white",
              fontWeight: 700,
              fontSize: "14px",
              textDecoration: "none",
              transition: "opacity 0.2s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            🔐 Log In
          </Link>
        )}
      </div>
    </aside>
  );
};
