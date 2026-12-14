import { CheckCircle2, LogOut } from "lucide-react";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { Button } from "@/components/ui/Button";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { useAuth, useCurrentUser } from "@/features/auth/hooks/useAuth";

export function LoginPage() {
  const { isAuthenticated, user, logout } = useAuth();
  useCurrentUser();

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Enter your credentials or access via biometric one-time passkey."
    >
      {isAuthenticated ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#16a37f]/30 bg-[#16a37f]/10 p-4 text-xs text-[#0b1c30]">
            <div className="flex items-center gap-2 font-bold text-[#16a37f]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Authenticated via JWT</span>
            </div>
            <p className="mt-2 font-semibold">{user?.full_name ?? "Sovereign Patron"}</p>
            {user?.email && <p className="text-[#45464e]">{user.email}</p>}
            {user?.role && (
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#795902]">
                Role: {user.role} · KYC: {user.kyc_status}
              </p>
            )}
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={logout}
            leftIcon={<LogOut className="h-3.5 w-3.5" />}
          >
            Sign Out
          </Button>
        </div>
      ) : (
        <LoginForm />
      )}
    </AuthLayout>
  );
}
