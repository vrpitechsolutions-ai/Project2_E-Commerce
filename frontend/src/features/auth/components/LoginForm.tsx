import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import FormError from "../../../components/ui/FormError";
import PasswordInput from "../../../components/ui/PasswordInput";
import type { IdentifierValue } from "../../../types/common.types";
import { ROUTES } from "../../../utils/constants";
import { emptyIdentifier, getFieldErrors, toIdentifier } from "../../../utils/validators";
import { useAuth } from "../hooks/useAuth";
import { loginSchema } from "../schemas/authSchema";
import { checkDummyLogin, DUMMY_USER } from "../services/mockAuth";
import { useAuthStore } from "../store/authStore";
import IdentifierInput from "./IdentifierInput";
import SocialButtons from "./SocialButtons";

export default function LoginForm() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState<IdentifierValue>(emptyIdentifier);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [otpNotice, setOtpNotice] = useState("");

  function toggleOtpMode() {
    setIsOtpMode((prev) => !prev);
    setErrors({});
    setLoginError("");
    setOtpNotice("");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    login.reset();
    setLoginError("");
    setOtpNotice("");

    const id = toIdentifier(identifier);

    if (isOtpMode) {
      if (!id) {
        setErrors({ identifier: "Enter a valid mobile number or email address." });
        return;
      }
      setErrors({});
      setOtpNotice("OTP login is coming soon. Please log in with your password.");
      return;
    }

    const result = loginSchema.safeParse({ identifier, password });
    if (!result.success || !id) {
      setErrors(result.success ? {} : getFieldErrors(result.error));
      return;
    }
    setErrors({});

    // TODO: Temporary demo login. Replace with login.mutate({ ...id, password })
    // and navigate to the dashboard on success once the backend is ready.
    if (!checkDummyLogin(id, password)) {
      setLoginError("Invalid username or password.");
      return;
    }
    setUser({ id: "1", name: DUMMY_USER.name });
    navigate(ROUTES.dashboard);
    login.mutate(
      { ...id, password },
      {
        onSuccess: () => navigate(ROUTES.dashboard),
        onError: (err) => setLoginError(err.message),
      },
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <Field label="Mobile number or email address" htmlFor="identifier" error={errors.identifier}>
        <IdentifierInput
          id="identifier"
          value={identifier}
          onChange={(v) => {
            setIdentifier(v);
            setErrors((er) => ({ ...er, identifier: "" }));
          }}
        />
      </Field>

      <div className="text-right">
        <button
          type="button"
          onClick={toggleOtpMode}
          className="text-base font-medium text-gold-700 hover:underline"
        >
          {isOtpMode ? "Log in with password instead?" : "Log in with OTP instead?"}
        </button>
      </div>

      {!isOtpMode && (
        <Field
          label="Password"
          htmlFor="password"
          error={errors.password}
          aside={
            <Link
              to={ROUTES.forgotPassword}
              className="text-base font-medium text-slate-700 hover:underline"
            >
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((er) => ({ ...er, password: "" }));
            }}
            autoComplete="current-password"
          />
        </Field>
      )}

      <FormError message={loginError || login.error?.message} />
      {otpNotice && (
        <p role="status" className="text-sm text-slate-600">
          {otpNotice}
        </p>
      )}

      {/* TODO: Remove together with the demo login. */}
      <p className="text-xs text-slate-500">
        Demo login: {DUMMY_USER.email} / {DUMMY_USER.password}
      </p>

      <div className="pt-4">
        <Button type="submit" disabled={login.isPending}>
          {isOtpMode ? (
            <>
              Send OTP <ArrowRight className="h-5 w-5" />
            </>
          ) : login.isPending ? (
            "Signing in..."
          ) : (
            <>
              Continue <ArrowRight className="h-5 w-5" />
            </>
          )}
        </Button>
      </div>

      <SocialButtons />
    </form>
  );
}
