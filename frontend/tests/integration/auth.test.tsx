import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { authService } from "@/features/auth/services/authService";
import { useAuthStore } from "@/features/auth/store/authStore";

function renderWithProviders(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe("Auth integration", () => {
  it("submits password login, stores tokens, and fetches current user", async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, "login").mockResolvedValue({
      access_token: "acc-123",
      refresh_token: "ref-456",
      token_type: "bearer",
    });
    vi.spyOn(authService, "getMe").mockResolvedValue({
      id: "user-1",
      email: "patron@aureus.vip",
      full_name: "Sovereign Patron",
      phone: null,
      role: "user",
      kyc_status: "verified",
      referral_code: "REF-1234",
    });

    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText(/mobile number or email address/i), "patron@aureus.vip");
    await user.type(screen.getByLabelText(/^password$/i), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: /^continue$/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
      expect(useAuthStore.getState().accessToken).toBe("acc-123");
      expect(window.localStorage.getItem("refresh_token")).toBe("ref-456");
    });
  });

  it("supports switching to OTP mode and requesting a 6-digit OTP", async () => {
    const user = userEvent.setup();
    vi.spyOn(authService, "requestOtp").mockResolvedValue({
      message: "6-digit OTP generated (valid for 5 minutes).",
      dev_otp: "654321",
    });

    renderWithProviders(<LoginForm />);

    await user.click(screen.getByRole("button", { name: /one-time password/i }));
    await user.type(screen.getByLabelText(/mobile number or email address/i), "patron@aureus.vip");
    await user.click(screen.getByRole("button", { name: /send 6-digit otp/i }));

    await waitFor(() => {
      expect(screen.getByText(/654321/)).toBeInTheDocument();
      expect(screen.getByLabelText(/6-digit one-time password/i)).toBeInTheDocument();
    });
  });
});
