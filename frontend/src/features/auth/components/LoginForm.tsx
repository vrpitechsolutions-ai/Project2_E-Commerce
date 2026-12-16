import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
// import { z } from "zod";
import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import FormError from "../../../components/ui/FormError";
import PasswordInput from "../../../components/ui/PasswordInput";
import type { IdentifierValue } from "../../../types/common.types";
import { ROUTES } from "../../../utils/constants";
import { emptyIdentifier, getFieldErrors, toIdentifier } from "../../../utils/validators";
import { useAuth } from "../hooks/useAuth";
import { loginSchema } from "../schemas/authSchema";
import IdentifierInput from "./IdentifierInput";
import SocialButtons from "./SocialButtons";

export default function LoginForm() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState<IdentifierValue>(emptyIdentifier);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isOtpMode, setIsOtpMode] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    login.reset();

    const id = toIdentifier(identifier);
    //  const otpLoginSchema = z.object({ identifier });

    if (isOtpMode) {
      if (!id) {
        setErrors({ identifier: "Please enter a valid mobile number or email" });
        return;
      }
      setErrors({});
      // TODO: Call your sendOtp mutation here, e.g., sendOtp.mutate(id)
      console.log("Sending OTP to:", id);
      //OTP not done yet
      return;
    }


    const result = loginSchema.safeParse({ identifier, password });
    if (!result.success || !id) {
      setErrors(result.success ? {} : getFieldErrors(result.error));
      return;
    }

    setErrors({});
    login.mutate({ ...id, password }); // TODO: redirect once a post-login page exists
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
          onClick={() => {
            setIsOtpMode((prev) => !prev);
            setErrors({});
          }}
          className="text-base font-medium text-gold-700 hover:underline"
        >
          {isOtpMode ? "Log in with Password instead?" : "Log in with OTP instead?"}
        </button>
      </div>


      {!isOtpMode && (
        <Field
        
          label="Password"
          htmlFor="password"
          error={errors.password}
          aside={
            <Link to={ROUTES.forgotPassword} className="text-base font-medium text-slate-700 hover:underline">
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

      <FormError message={login.error?.message} />
      {login.isSuccess && (
        <p role="status" className="text-emerald-700">Signed in successfully.</p>
      )}


      <div className="pt-4">
        <Button type="submit" disabled={login.isPending}>
          {isOtpMode ? (
            <>Send OTP <ArrowRight className="h-5 w-5" /></>
          ) : login.isPending ? (
            "Signing in..."
          ) : (
            <>Continue <ArrowRight className="h-5 w-5" /></>
          )}
        </Button>
      </div>

      <SocialButtons />
    </form>
  );
}
