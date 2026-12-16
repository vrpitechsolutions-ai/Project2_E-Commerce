import AuthLayout from "../../../components/layouts/AuthLayout";
import LoginForm from "../components/LoginForm";

export default function LoginPage() {
  return (
    <AuthLayout active="login" title="Welcome back" subtitle="Enter your credentials or access via biometric one-time passkey.">
      <LoginForm />
    </AuthLayout>
  );
}
