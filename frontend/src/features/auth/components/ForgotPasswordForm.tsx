import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import Button, { buttonClass } from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import FormError from "../../../components/ui/FormError";
import type { IdentifierValue } from "../../../types/common.types";
import { ROUTES } from "../../../utils/constants";
import { emptyIdentifier, getFieldErrors, toIdentifier } from "../../../utils/validators";
import { useAuth } from "../hooks/useAuth";
import { forgotPasswordSchema } from "../schemas/authSchema";
import IdentifierInput from "./IdentifierInput";

export default function ForgotPasswordForm() {
  const { forgotPassword } = useAuth();
  const [identifier, setIdentifier] = useState<IdentifierValue>(emptyIdentifier);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    forgotPassword.reset();

    const result = forgotPasswordSchema.safeParse({ identifier });
    const id = toIdentifier(identifier);
    if (!result.success || !id) {
      setErrors(result.success ? {} : getFieldErrors(result.error));
      return;
    }

    setErrors({});
    forgotPassword.mutate(id);
  }

  if (forgotPassword.isSuccess)
    return (
      <div className="space-y-6">
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-base text-emerald-800">
          If an account exists for that email or number, we've sent reset instructions.
        </p>
        <Link to={ROUTES.login} className={buttonClass}>Back to login</Link>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Mobile number or email address" error={errors.identifier}>
        <IdentifierInput
        id="identifier"
          value={identifier}
          onChange={(v) => {
            setIdentifier(v);
            setErrors({});
          }}
        />
      </Field>
      <FormError message={forgotPassword.error?.message} />
      <Button type="submit" disabled={forgotPassword.isPending}>
        {forgotPassword.isPending ? "Sending…" : "Send reset instructions"}
      </Button>
      <p className="text-center text-lg">
        <Link to={ROUTES.login} className="font-medium text-gold-700 hover:underline">Back to login</Link>
      </p>
    </form>
  );
}
