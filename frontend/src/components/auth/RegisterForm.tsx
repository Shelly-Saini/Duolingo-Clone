"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { RegisterPayload } from "../../types/api";
import { Button } from "../ui/Button";
import styles from "./AuthForm.module.css";

export const RegisterForm: React.FC = () => {
  const router = useRouter();
  const { register, isLoading } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password validation
  const passwordErrors: string[] = [];
  if (password.length > 0 && password.length < 6) {
    passwordErrors.push("Password must be at least 6 characters");
  }
  if (password && confirmPassword && password !== confirmPassword) {
    passwordErrors.push("Passwords do not match");
  }

  // Username validation
  const usernameErrors: string[] = [];
  if (username.length > 0 && username.length < 3) {
    usernameErrors.push("Username must be at least 3 characters");
  }
  if (username.length > 50) {
    usernameErrors.push("Username must be 50 characters or less");
  }

  // Email validation (basic)
  const emailErrors: string[] = [];
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailErrors.push("Please enter a valid email address");
  }

  const hasErrors = passwordErrors.length > 0 || usernameErrors.length > 0 || emailErrors.length > 0;
  const isFormValid = username && email && password && confirmPassword && !hasErrors;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isFormValid) {
      setError("Please fix the errors above");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: RegisterPayload = {
        username,
        email,
        password,
      };
      await register(payload);
      router.push("/");
    } catch (err: any) {
      const errorMsg = err.detail || err.message || "Registration failed. Please try again.";
      setError(errorMsg);
      console.error("Register error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h1 className={styles.title}>Create Account</h1>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.formGroup}>
        <label htmlFor="username" className={styles.label}>
          Username
        </label>
        <input
          id="username"
          type="text"
          className={styles.input}
          placeholder="Choose a username (3-50 characters)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          disabled={isSubmitting}
        />
        {usernameErrors.length > 0 && (
          <ul className={styles.validationErrors}>
            {usernameErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="email" className={styles.label}>
          Email Address
        </label>
        <input
          id="email"
          type="email"
          className={styles.input}
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isSubmitting}
        />
        {emailErrors.length > 0 && (
          <ul className={styles.validationErrors}>
            {emailErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="password" className={styles.label}>
          Password
        </label>
        <input
          id="password"
          type="password"
          className={styles.input}
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={isSubmitting}
        />
        {passwordErrors.length > 0 && (
          <ul className={styles.validationErrors}>
            {passwordErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="confirmPassword" className={styles.label}>
          Confirm Password
        </label>
        <input
          id="confirmPassword"
          type="password"
          className={styles.input}
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          disabled={isSubmitting}
        />
      </div>

      <Button
        className={styles.submitBtn}
        disabled={isSubmitting || isLoading || !isFormValid}
      >
        {isSubmitting ? "Creating Account..." : "Sign Up"}
      </Button>

      <div className={styles.footer}>
        <p>
          Already have an account?{" "}
          <a href="/login" className={styles.link}>
            Log in
          </a>
        </p>
      </div>
    </form>
  );
};
