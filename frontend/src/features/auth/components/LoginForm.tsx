import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { loginSchema, otpVerifySchema, passwordResetConfirmSchema } from "@/features/auth/schemas/authSchema";
import { ApiError } from "@/services/api/apiError";

type AuthMode = "password" | "otp" | "reset";

export function LoginForm() {
  const {
    loginMutation,
    otpRequestMutation,
    otpVerifyMutation,
    passwordResetRequestMutation,
    passwordResetConfirmMutation,
    ssoMutation,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<AuthMode>("password");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [devHint, setDevHint] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loading =
    loginMutation.isPending ||
    otpRequestMutation.isPending ||
    otpVerifyMutation.isPending ||
    passwordResetRequestMutation.isPending ||
    passwordResetConfirmMutation.isPending ||
    ssoMutation.isPending;

  function formatError(err: unknown, fallback: string): string {
    if (err instanceof ApiError) return err.message;
    if (err instanceof Error) return err.message;
    return fallback;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);

    try {
      if (authMode === "password") {
        const parsed = loginSchema.safeParse({ email, password });
        if (!parsed.success) {
          setError(parsed.error.errors[0]?.message ?? "Invalid credentials.");
          return;
        }
        await loginMutation.mutateAsync(parsed.data);
        return;
      }

      if (authMode === "otp") {
        if (!otpSent) {
          const res = await otpRequestMutation.mutateAsync({ email });
          setOtpSent(true);
          setDevHint(res.dev_otp);
          return;
        }
        const parsed = otpVerifySchema.safeParse({ email, otp: otpCode });
        if (!parsed.success) {
          setError(parsed.error.errors[0]?.message ?? "Invalid OTP.");
          return;
        }
        await otpVerifyMutation.mutateAsync(parsed.data);
        return;
      }

      if (!resetSent) {
        const res = await passwordResetRequestMutation.mutateAsync({ email });
        setResetSent(true);
        setDevHint(res.dev_otp);
        return;
      }

      const parsed = passwordResetConfirmSchema.safeParse({
        email,
        reset_token: resetToken,
        new_password: newPassword,
      });
      if (!parsed.success) {
        setError(parsed.error.errors[0]?.message ?? "Invalid reset details.");
        return;
      }
      await passwordResetConfirmMutation.mutateAsync(parsed.data);
      setAuthMode("password");
      setResetSent(false);
      setDevHint(null);
      setStatusMsg("Password updated. Sign in with your new password.");
    } catch (err) {
      setError(formatError(err, "Authentication failed."));
    }
  }

  async function handleSso(provider: "google" | "apple") {
    const ssoEmail = email.trim() || `${provider}.patron@aureus.vip`;
    setError(null);
    try {
      await ssoMutation.mutateAsync({
        provider,
        email: ssoEmail,
        full_name: provider === "google" ? "Google Sovereign Patron" : "Apple ID Patron",
      });
    } catch (err) {
      setError(formatError(err, "SSO login failed."));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-[#e5484d]/30 bg-[#ffdad6]/50 px-4 py-2.5 text-xs font-medium text-[#ba1a1a]">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#16a37f]/30 bg-[#16a37f]/10 px-4 py-2.5 text-xs font-medium text-[#16a37f]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {statusMsg}
        </div>
      )}
      {devHint && (
        <div className="rounded-xl border border-[#16a37f]/30 bg-[#16a37f]/10 px-4 py-2.5 text-xs font-medium text-[#16a37f]">
          Dev Token / OTP:{" "}
          <strong className="font-[family-name:var(--font-mono)]">{devHint}</strong>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block text-[10px] font-bold uppercase tracking-wider text-[#45464e]"
        >
          Mobile Number or Email Address
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="demo@fintech.in"
          className="mt-1.5 w-full rounded-xl border border-[#c5c6cf] bg-[#f8f9ff] px-3.5 py-2.5 text-xs text-[#0b1c30] outline-none focus:border-[#0b1c30]"
        />
        <div className="mt-1.5 text-right">
          <button
            type="button"
            onClick={() => {
              setAuthMode(authMode === "otp" ? "password" : "otp");
              setOtpSent(false);
              setResetSent(false);
              setDevHint(null);
              setError(null);
            }}
            className="text-[11px] font-semibold text-[#795902] hover:underline"
          >
            {authMode === "otp"
              ? "Log in with Password instead"
              : "Log in with One-Time Password (OTP) instead"}
          </button>
        </div>
      </div>

      {authMode === "password" && (
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-[10px] font-bold uppercase tracking-wider text-[#45464e]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => {
                setAuthMode("reset");
                setResetSent(false);
                setDevHint(null);
                setError(null);
              }}
              className="text-[11px] font-medium text-[#7684a8] hover:text-[#0b1c30]"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative mt-1.5">
            <input
              id="password"
              type={showPwd ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-[#c5c6cf] bg-[#f8f9ff] px-3.5 py-2.5 pr-10 text-xs text-[#0b1c30] outline-none focus:border-[#0b1c30]"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7684a8] hover:text-[#0b1c30]"
              aria-label="Toggle password visibility"
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}

      {authMode === "otp" && otpSent && (
        <div>
          <label
            htmlFor="otp"
            className="block text-[10px] font-bold uppercase tracking-wider text-[#45464e]"
          >
            6-Digit One-Time Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="otp"
              type="text"
              required
              minLength={6}
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="000000"
              className="w-full rounded-xl border border-[#c5c6cf] bg-[#f8f9ff] px-3.5 py-2.5 pl-10 font-[family-name:var(--font-mono)] text-xs tracking-widest text-[#0b1c30] outline-none focus:border-[#0b1c30]"
            />
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#795902]" />
          </div>
        </div>
      )}

      {authMode === "reset" && resetSent && (
        <div className="space-y-3">
          <input
            type="text"
            required
            value={resetToken}
            onChange={(e) => setResetToken(e.target.value)}
            placeholder="Reset Token (e.g. RST-XXXXXX)"
            className="w-full rounded-xl border border-[#c5c6cf] bg-[#f8f9ff] px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-xs text-[#0b1c30]"
          />
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Password (min 8 chars)"
            className="w-full rounded-xl border border-[#c5c6cf] bg-[#f8f9ff] px-3.5 py-2.5 text-xs text-[#0b1c30]"
          />
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d4af5a] to-[#e4c170] px-4 py-3 text-xs font-bold text-[#0b1c30] shadow-sm transition hover:brightness-95 disabled:opacity-60"
      >
        {loading
          ? "Processing..."
          : authMode === "password"
          ? "Continue"
          : authMode === "otp"
          ? otpSent
            ? "Verify OTP & Continue"
            : "Send 6-Digit OTP"
          : resetSent
          ? "Confirm New Password"
          : "Send Reset Token"}
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="pt-2">
        <p className="text-center text-[11px] text-[#7684a8]">or continue with secure SSO</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSso("google")}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#c5c6cf] py-2 text-xs font-semibold text-[#0b1c30] hover:bg-[#f8f9ff]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Google
          </button>
          <button
            type="button"
            onClick={() => handleSso("apple")}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#c5c6cf] py-2 text-xs font-semibold text-[#0b1c30] hover:bg-[#f8f9ff]"
          >
            <svg className="h-4 w-4 fill-[#0b1c30]" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
            </svg>
            Apple ID
          </button>
        </div>
      </div>
    </form>
  );
}
