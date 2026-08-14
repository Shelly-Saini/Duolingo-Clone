"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../lib/api";
import { Lesson, Exercise, SubmitAnswerRequest, CompleteLessonResponse } from "../../../types/api";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import { FeedbackBar } from "../../../components/lesson/FeedbackBar";
import { ExerciseRenderer } from "../../../components/lesson/ExerciseRenderer";
import { OutOfHeartsModal } from "../../../components/lesson/OutOfHeartsModal";
import { LessonComplete } from "../../../components/lesson/LessonComplete";

interface PageProps {
  params: Promise<{ lessonId: string }>;
}

export default function LessonPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const lessonId = parseInt(resolvedParams.lessonId, 10);
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [exerciseIndex, setExerciseIndex] = useState<number>(0);
  const [currentAnswer, setCurrentAnswer] = useState<any>(null);
  const [userAnswers, setUserAnswers] = useState<SubmitAnswerRequest[]>([]);
  
  const [hearts, setHearts] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Submission & Loop States
  const [submissionState, setSubmissionState] = useState<"idle" | "submitting" | "evaluated" | "out_of_hearts" | "complete">("idle");
  const [evalResult, setEvalResult] = useState<{ correct: boolean; message: string; correct_answer?: string } | null>(null);
  const [completionResult, setCompletionResult] = useState<CompleteLessonResponse | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    async function loadLessonData() {
      try {
        setLoading(true);
        setError(null);
        
        const [lessonData, userProgress] = await Promise.all([
          api.getLesson(lessonId),
          api.getUserProgress("me"),
        ]);

        setLesson(lessonData);
        setHearts(userProgress.hearts);
      } catch (err: any) {
        console.error("Failed to load lesson:", err);
        setError(err.detail || err.message || "Failed to load lesson.");
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading && isAuthenticated && !isNaN(lessonId)) {
      loadLessonData();
    }
  }, [lessonId, isAuthenticated, authLoading]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "var(--bg-page)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", padding: "48px" }}>
          <span style={{ fontSize: "48px" }}>🦉</span>
          <h2 style={{ fontSize: "22px", fontWeight: 800, marginTop: "16px", color: "#ffffff" }}>
            Preparing your Korean lesson...
          </h2>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "var(--bg-page)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <Card style={{ textAlign: "center", padding: "40px", maxWidth: "480px", width: "100%" }}>
          <span style={{ fontSize: "48px" }}>⚠️</span>
          <h2 style={{ fontSize: "24px", fontWeight: 800, marginTop: "16px", color: "var(--duo-red)" }}>
            Lesson Unavailable
          </h2>
          <p style={{ fontSize: "15px", color: "var(--text-muted)", marginTop: "8px", fontWeight: 600 }}>
            {error || "Could not retrieve lesson content."}
          </p>
          <Link href="/" style={{ marginTop: "24px", display: "block" }}>
            <Button variant="blue" size="md" fullWidth>
              RETURN TO LEARNING PATH
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Final Celebration Screen Render
  if (submissionState === "complete" && completionResult) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "var(--bg-page)", padding: "48px 24px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LessonComplete result={completionResult} onContinue={() => router.push("/")} />
      </div>
    );
  }

  const currentExercise = lesson.exercises[exerciseIndex];
  const progressPercent = Math.round(((exerciseIndex + 1) / lesson.exercises.length) * 100);

  // Check if answer is provided for active exercise
  const hasAnswer = () => {
    if (!currentAnswer) return false;
    if (typeof currentAnswer === "string") return currentAnswer.trim().length > 0;
    if (Array.isArray(currentAnswer)) {
      if (currentExercise.type === "translate") return currentAnswer.length > 0;
      if (currentExercise.type === "match_pairs") return currentAnswer.length === (currentExercise.content?.pairs?.length || 0);
    }
    return false;
  };

  // Format payload before submitting to backend
  const formatPayloadAnswer = () => {
    if (currentExercise.type === "translate" && Array.isArray(currentAnswer)) {
      // Convert word bank keys ["Hello_0", "there_1"] to "Hello there"
      return currentAnswer.map((key: string) => key.split("_")[0]).join(" ");
    }
    return currentAnswer;
  };

  // Submit Answer to Backend
  const handleSubmit = async () => {
    if (!hasAnswer() || submissionState === "submitting") return;

    try {
      setSubmissionState("submitting");
      const formattedAnswer = formatPayloadAnswer();
      const payload: SubmitAnswerRequest = { exercise_id: currentExercise.id, answer: formattedAnswer };

      const res = await api.submitAnswer(lessonId, payload);

      setEvalResult({ correct: res.correct, message: res.message, correct_answer: res.correct_answer });
      setHearts(res.hearts);
      setSubmissionState("evaluated");

      // Record answer payload for final lesson completion call
      setUserAnswers((prev) => {
        const filtered = prev.filter((a) => a.exercise_id !== currentExercise.id);
        return [...filtered, payload];
      });
    } catch (err: any) {
      if (err.detail === "out_of_hearts" || err.status === 403) {
        setSubmissionState("out_of_hearts");
      } else {
        console.error("Submission failed:", err);
      }
    }
  };

  // Continue to Next Exercise or Complete Lesson
  const handleContinue = async () => {
    if (exerciseIndex < lesson.exercises.length - 1) {
      // Advance to next exercise
      setExerciseIndex((prev) => prev + 1);
      setCurrentAnswer(null);
      setEvalResult(null);
      setSubmissionState("idle");
    } else {
      // Final exercise completed -> trigger lesson completion API call
      try {
        setSubmissionState("submitting");
        const res = await api.completeLesson(lessonId, { answers: userAnswers });
        setCompletionResult(res);
        setSubmissionState("complete");
      } catch (err: any) {
        console.error("Failed to complete lesson:", err);
        router.push("/");
      }
    }
  };

  const handleRefillHearts = async () => {
    try {
      const res = await api.refillHearts();
      setHearts(res.hearts);
      setSubmissionState("idle");
    } catch (err: any) {
      console.error("Failed to refill hearts:", err);
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--bg-page)", display: "flex", flexDirection: "column" }}>
      {/* Top Bar Header */}
      <header
        style={{
          height: "64px",
          borderBottom: "2px solid var(--border-color)",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          gap: "24px",
          position: "sticky",
          top: 0,
          backgroundColor: "#131f24",
          zIndex: 100,
        }}
      >
        <Link href="/" title="Exit Lesson">
          <Button variant="outline" size="sm" style={{ padding: "8px 12px", color: "#ffffff" }}>
            ✕
          </Button>
        </Link>

        <div style={{ flex: 1 }}>
          <ProgressBar progress={progressPercent} height={16} />
        </div>

        <div style={{ fontWeight: 800, color: "var(--duo-red)", fontSize: "18px", display: "flex", alignItems: "center", gap: "6px" }}>
          <span>❤️</span>
          <span>{hearts}</span>
        </div>
      </header>

      {/* Main Exercise Area */}
      <main
        style={{
          flex: 1,
          maxWidth: "680px",
          width: "100%",
          margin: "0 auto",
          padding: "40px 24px 140px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ExerciseRenderer
          exercise={currentExercise}
          userAnswer={currentAnswer}
          onChangeAnswer={(ans) => setCurrentAnswer(ans)}
          onSubmit={handleSubmit}
          disabled={submissionState !== "idle"}
        />
      </main>

      {/* Footer Action Bar */}
      {submissionState !== "evaluated" && (
        <footer
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#131f24",
            borderTop: "2px solid var(--border-color)",
            padding: "20px 32px",
            zIndex: 200,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div style={{ maxWidth: "680px", width: "100%", display: "flex", justifyContent: "flex-end" }}>
            <Button
              variant="green"
              size="lg"
              disabled={!hasAnswer() || submissionState === "submitting"}
              onClick={handleSubmit}
            >
              {submissionState === "submitting" ? "CHECKING..." : "CHECK"}
            </Button>
          </div>
        </footer>
      )}

      {/* Interactive Bottom Feedback Bar */}
      {submissionState === "evaluated" && evalResult && (
        <FeedbackBar
          status={evalResult.correct ? "correct" : "incorrect"}
          message={evalResult.message}
          correctAnswer={evalResult.correct ? undefined : evalResult.correct_answer}
          onContinue={handleContinue}
        />
      )}

      {/* Out of Hearts Modal */}
      <OutOfHeartsModal
        isOpen={submissionState === "out_of_hearts"}
        onRefill={handleRefillHearts}
        onExit={() => router.push("/")}
      />
    </div>
  );
}
