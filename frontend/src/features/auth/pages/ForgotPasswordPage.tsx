import AuthLayout from "../../../components/layouts/AuthLayout";
import ForgotPasswordForm from "../components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout active="login" title="Forgot Password?" subtitle="Enter your registered email address or mobile number to reset your password.">
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
