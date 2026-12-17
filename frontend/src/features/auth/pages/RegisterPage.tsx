import AuthLayout from "../../../components/layouts/AuthLayout";
import RegisterForm from "../components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthLayout active="register" title="Create your account" subtitle="Set up your private vault in a few minutes.">
      <RegisterForm />
    </AuthLayout>
  );
}
