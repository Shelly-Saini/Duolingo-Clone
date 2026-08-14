"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { UserProfile, CoursePath, SkillPath } from "../types/api";
import { AppShell } from "../components/layout/AppShell";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { ProgressBar } from "../components/ui/ProgressBar";
import { Modal } from "../components/ui/Modal";
import { SkillNode } from "../components/path/SkillNode";
import { UnitHeader } from "../components/path/UnitHeader";

export default function Home() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [coursePath, setCoursePath] = useState<CoursePath | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Skill click modal & toast states
  const [selectedSkill, setSelectedSkill] = useState<SkillPath | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadBackendData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch authenticated user profile and Korean course path from FastAPI backend
      const [profileData, pathData] = await Promise.all([
        api.getUserProgress("me"),
        api.getCoursePath("KO-BEGINNER"),
      ]);

      setUserProfile(profileData);
      setCoursePath(pathData);
    } catch (err: any) {
      console.error("Failed to load backend data:", err);
      setError(err.detail || err.message || "Could not connect to FastAPI backend server.");
    } finally {
      setLoading(false);
    }
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  // Load user data when authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadBackendData();
    }
  }, [isAuthenticated, authLoading]);

  const handleRefillHearts = async () => {
    try {
      const res = await api.refillHearts();
      setUserProfile((prev) => (prev ? { ...prev, hearts: res.hearts } : null));
      setToastMessage("❤️ Hearts refilled to maximum (5)!");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      console.error("Failed to refill hearts:", err);
    }
  };

  const handleSkillClick = (skill: SkillPath) => {
    if (skill.status === "LOCKED") {
      setToastMessage("🔒 Complete the previous skill first to unlock this skill!");
      setTimeout(() => setToastMessage(null), 3500);
      return;
    }
    setSelectedSkill(skill);
    setIsModalOpen(true);
  };

  const handleStartLesson = () => {
    if (!selectedSkill) return;
    setIsModalOpen(false);

    // Map skill to corresponding lesson ID (Skill 1 -> Lesson 1, Skill 2 -> Lesson 3, Skill 3 -> Lesson 5, etc.)
    const targetLessonId = (selectedSkill.order_index - 1) * 2 + 1;
    router.push(`/lesson/${targetLessonId}`);
  };

  return (
    <AppShell userProfile={userProfile} authUser={user} onRefillHearts={handleRefillHearts}>
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          className="animate-pop"
          style={{
            position: "fixed",
            top: "80px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#202f36",
            border: "2px solid var(--duo-blue)",
            color: "#ffffff",
            padding: "12px 24px",
            borderRadius: "16px",
            fontWeight: 700,
            fontSize: "14px",
            zIndex: 1000,
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Course Header Banner */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          backgroundColor: "var(--bg-card)",
          padding: "20px 24px",
          borderRadius: "20px",
          border: "2px solid var(--border-color)",
          boxShadow: "0 4px 0 var(--border-color-dark)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              fontSize: "36px",
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              backgroundColor: "var(--duo-blue-light)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid var(--duo-blue)",
            }}
          >
            🇰🇷
          </div>
          <div>
            <span style={{ fontSize: "11px", fontWeight: 800, color: "var(--duo-blue)", textTransform: "uppercase", letterSpacing: "1px" }}>
              Active Course
            </span>
            <h1 style={{ fontSize: "22px", fontWeight: 800, color: "#ffffff", marginTop: "1px" }}>
              {coursePath?.title || "Korean for Beginners"}
            </h1>
          </div>
        </div>

        {coursePath && (
          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-muted)" }}>Course Progress</span>
            <div style={{ fontSize: "18px", fontWeight: 800, color: "var(--duo-green)" }}>
              {coursePath.units.flatMap((u) => u.skills).filter((s) => s.status === "COMPLETED").length} / {coursePath.units.flatMap((u) => u.skills).length} Skills
            </div>
          </div>
        )}
      </div>

      {/* Main Learning Path Grid */}
      <div className="main-grid-layout" style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "28px" }}>
        {/* Left Column: S-Curved Flowing Learning Path */}
        <div>
          {loading ? (
            <Card style={{ textAlign: "center", padding: "48px" }}>
              <span style={{ fontSize: "40px" }}>🦉</span>
              <h3 style={{ fontSize: "18px", fontWeight: 800, marginTop: "12px", color: "#ffffff" }}>
                Loading Korean Learning Path...
              </h3>
            </Card>
          ) : error ? (
            <Card style={{ textAlign: "center", padding: "40px" }}>
              <span style={{ fontSize: "40px" }}>⚠️</span>
              <h3 style={{ fontSize: "20px", fontWeight: 800, marginTop: "12px", color: "var(--duo-red)" }}>
                Couldn't load your learning path
              </h3>
              <p style={{ fontSize: "14px", color: "var(--text-muted)", marginTop: "6px", fontWeight: 600 }}>
                {error}
              </p>
              <Button variant="blue" size="md" onClick={loadBackendData} style={{ marginTop: "16px" }}>
                RETRY LOADING
              </Button>
            </Card>
          ) : coursePath ? (
            coursePath.units.map((unit) => (
              <section key={unit.id} style={{ marginBottom: "28px" }}>
                <UnitHeader unit={unit} />

                {/* S-Curved Skill Nodes Path Container */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    padding: "8px 0",
                    position: "relative",
                  }}
                >
                  {unit.skills.map((skill, idx) => (
                    <SkillNode
                      key={skill.id}
                      skill={skill}
                      index={idx}
                      onClick={handleSkillClick}
                    />
                  ))}
                </div>
              </section>
            ))
          ) : null}
        </div>

        {/* Right Column: Gamification Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* User Profile Card */}
          <Card>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" }}>
              <div
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "50%",
                  backgroundColor: "var(--duo-green-light)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "28px",
                  border: "2px solid var(--duo-green)",
                }}
              >
                🦉
              </div>
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#ffffff" }}>
                  {userProfile?.username || "demo_learner"}
                </h3>
                <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--duo-blue)" }}>
                  Leaderboard Rank #{userProfile?.rank || 5}
                </span>
              </div>
            </div>

            {/* Daily XP Goal */}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 800, marginBottom: "6px" }}>
                <span>Daily XP Goal</span>
                <span>{userProfile?.daily_xp_earned || 30} / {userProfile?.daily_xp_goal || 50} XP</span>
              </div>
              <ProgressBar
                progress={((userProfile?.daily_xp_earned || 30) / (userProfile?.daily_xp_goal || 50)) * 100}
                color="var(--duo-yellow)"
                height={12}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div style={{ padding: "12px", border: "2px solid var(--border-color)", borderRadius: "14px", textAlign: "center" }}>
                <span style={{ fontSize: "20px" }}>🎓</span>
                <div style={{ fontSize: "16px", fontWeight: 800, marginTop: "2px" }}>{userProfile?.completed_skills || 2}</div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)" }}>Skills Done</div>
              </div>
              <div style={{ padding: "12px", border: "2px solid var(--border-color)", borderRadius: "14px", textAlign: "center" }}>
                <span style={{ fontSize: "20px" }}>🏆</span>
                <div style={{ fontSize: "16px", fontWeight: 800, marginTop: "2px" }}>{userProfile?.earned_achievements?.length || 5}</div>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)" }}>Badges</div>
              </div>
            </div>
          </Card>

          {/* Leaderboard Summary Card */}
          <Card style={{ backgroundColor: "#182e38", borderColor: "var(--duo-blue)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "11px", fontWeight: 800, color: "var(--duo-blue)", textTransform: "uppercase" }}>
                  Weekly League
                </span>
                <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--duo-yellow)" }}>
                  Rank #{userProfile?.rank || 5}
                </span>
              </div>
              <h4 style={{ fontSize: "16px", fontWeight: 800, color: "#ffffff" }}>
                Compete with other learners!
              </h4>
              <Link href="/leaderboard">
                <Button variant="blue" size="sm" fullWidth>
                  VIEW LEADERBOARD
                </Button>
              </Link>
            </div>
          </Card>

          {/* Hearts Status & Refill Card */}
          <Card>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "26px" }}>❤️</span>
                <div>
                  <h4 style={{ fontSize: "15px", fontWeight: 800, color: "#ffffff" }}>Hearts Remaining</h4>
                  <p style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)" }}>
                    {userProfile?.hearts ?? 5} / 5 Hearts
                  </p>
                </div>
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              fullWidth
              onClick={handleRefillHearts}
              disabled={(userProfile?.hearts ?? 5) >= 5}
            >
              {(userProfile?.hearts ?? 5) >= 5 ? "HEARTS FULL (5/5)" : "REFILL HEARTS (FREE)"}
            </Button>
          </Card>
        </div>
      </div>

      {/* Skill Detail Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedSkill?.title || "Skill Info"}>
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "56px",
              width: "100px",
              height: "100px",
              borderRadius: "50%",
              backgroundColor: selectedSkill?.status === "COMPLETED" ? "var(--duo-yellow)" : "var(--duo-green)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto",
              boxShadow: "0 6px 0 rgba(0,0,0,0.3)",
            }}
          >
            {selectedSkill?.status === "COMPLETED" ? "👑" : "📖"}
          </div>

          <div>
            <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#ffffff" }}>
              {selectedSkill?.title}
            </h3>
            <p style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-muted)", marginTop: "4px" }}>
              Status: <strong>{selectedSkill?.status}</strong> &bull; Progress: {selectedSkill?.lessons_completed} of {selectedSkill?.total_lessons} Lessons Completed
            </p>
          </div>

          <Button variant="green" size="lg" fullWidth onClick={handleStartLesson}>
            {selectedSkill?.status === "COMPLETED" ? "PRACTICE SKILL (+0 XP)" : "START LESSON (+10 XP)"}
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}
