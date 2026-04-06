"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });

    if (error) {
      setError("이메일 전송에 실패했습니다. 다시 시도해주세요.");
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f5f5",
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "40px",
          borderRadius: "8px",
          width: "360px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <h1 style={{ marginBottom: "8px", fontSize: "24px", fontWeight: "bold" }}>비밀번호 재설정</h1>
        {sent ? (
          <>
            <p style={{ fontSize: "14px", color: "#333", marginBottom: "24px" }}>
              <strong>{email}</strong>으로 재설정 링크를 보냈어요. 이메일을 확인해주세요.
            </p>
            <a href="/login" style={{ display: "block", textAlign: "center", color: "#1677ff", fontSize: "14px" }}>
              로그인으로 돌아가기
            </a>
          </>
        ) : (
          <>
            <p style={{ fontSize: "14px", color: "#666", marginBottom: "24px" }}>
              가입한 이메일을 입력하면 재설정 링크를 보내드려요.
            </p>
            <form onSubmit={handleReset}>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", marginBottom: "4px", fontSize: "14px" }}>이메일</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              {error && <p style={{ color: "red", fontSize: "14px", marginBottom: "16px" }}>{error}</p>}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "10px",
                  background: "#1677ff",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                {loading ? "전송 중..." : "재설정 링크 보내기"}
              </button>
            </form>
            <p style={{ marginTop: "16px", textAlign: "center", fontSize: "14px" }}>
              <a href="/login" style={{ color: "#888" }}>
                로그인으로 돌아가기
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
