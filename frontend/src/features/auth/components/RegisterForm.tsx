import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import FieldError from "../../../components/ui/FieldError";
import FormError from "../../../components/ui/FormError";
import Input from "../../../components/ui/Input";
import PasswordInput from "../../../components/ui/PasswordInput";
import type { IdentifierValue } from "../../../types/common.types";
import { ROUTES } from "../../../utils/constants";
import { emptyIdentifier, getFieldErrors, toIdentifier } from "../../../utils/validators";
import { useAuth } from "../hooks/useAuth";
import { registerSchema } from "../schemas/authSchema";
import { useAuthStore } from "../store/authStore";
import IdentifierInput from "./IdentifierInput";
import SocialButtons from "./SocialButtons";

interface RegisterFormState {
  name: string;
  identifier: IdentifierValue;
  password: string;
  confirm: string;
  agree: boolean;
}

const initialForm = (): RegisterFormState => ({
  name: "",
  identifier: emptyIdentifier(),
  password: "",
  confirm: "",
  agree: false,
});

export default function RegisterForm() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const { register } = useAuth();
  const [form, setForm] = useState<RegisterFormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update<K extends keyof RegisterFormState>(key: K, value: RegisterFormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: "" }));
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    register.reset();

    const result = registerSchema.safeParse(form);
    const id = toIdentifier(form.identifier);
    if (!result.success || !id) {
      setErrors(result.success ? {} : getFieldErrors(result.error));
      return;
    }

    setErrors({});

    // TODO: Temporary redirect. Replace with register.mutate({ ...id, name, password })
    // and navigate on success once the backend is ready.
    setUser({ id: "1", name: form.name.trim() });
    navigate(ROUTES.dashboard);
    register.mutate(
      { ...id, name: form.name.trim(), password: form.password },
      {
        onSuccess: () => navigate(ROUTES.dashboard),
      },
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Field label="Full name" error={errors.name} htmlFor="name">
        <Input
          id="name"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="As on your government ID"
          autoComplete="name"
          required
        />
      </Field>

      <Field label="Mobile number or email address" error={errors.identifier} htmlFor="identifier">
        <IdentifierInput id="identifier" value={form.identifier} onChange={(v) => update("identifier", v)} />
      </Field>

      <Field label="Password" error={errors.password} htmlFor="password">
        <PasswordInput
          id="password"
          name="password"
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          autoComplete="new-password"
        />
      </Field>

      <Field label="Confirm password" error={errors.confirm} htmlFor="confirm">
        <PasswordInput
          id="confirm"
          name="confirm"
          value={form.confirm}
          onChange={(e) => update("confirm", e.target.value)}
          autoComplete="new-password"
        />
      </Field>

      <div>
        <label className="flex items-start gap-3 text-base text-slate-600">
          <input
            type="checkbox"
            checked={form.agree}
            onChange={(e) => update("agree", e.target.checked)}
            className="mt-1 h-5 w-5 accent-[#0f1f44]"
          />
          I agree to the Terms of Service and Privacy Policy.
        </label>
        <FieldError message={errors.agree} />
      </div>

      <FormError message={register.error?.message} />

      <Button type="submit" disabled={register.isPending}>
        {register.isPending ? "Creating account…" : <>Create account <ArrowRight className="h-5 w-5" /></>}
      </Button>

      <SocialButtons />
    </form>
  );
}
