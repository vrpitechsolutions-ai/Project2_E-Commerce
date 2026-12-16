import { useState, type ChangeEventHandler } from "react";
import { Eye, EyeOff } from "lucide-react";
import Input from "./Input";

interface PasswordInputProps {
  id?: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  name?: string;
  autoComplete?: string;
}

export default function PasswordInput({
  id,
  value,
  onChange,
  name = "password",
  autoComplete,
}: PasswordInputProps) {
  const [show, setShow] = useState(false);
  return (
    <Input
      id={id}
      name={name}
      type={show ? "text" : "password"}
      value={value}
      onChange={onChange}
      autoComplete={autoComplete}
      className="tracking-wider"
      required
      minLength={8}
      trailing={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="pr-5 text-ink"
        >
          {show ? <EyeOff className="h-6 w-6" /> : <Eye className="h-6 w-6" />}
        </button>
      }
    />
  );
}