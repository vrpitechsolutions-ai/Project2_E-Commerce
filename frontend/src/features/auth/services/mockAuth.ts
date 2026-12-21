import type { Identifier } from "../../../types/common.types";

// Temporary demo account until the backend is ready.
export const DUMMY_USER = {
  name: "Vikramaditya S.",
  email: "admin@aureus.com",
  phone: "9999999999",
  password: "Admin@123",
};

export function checkDummyLogin(id: Identifier, password: string): boolean {
  const idMatches =
    id.type === "email" ? id.email === DUMMY_USER.email : id.phone === DUMMY_USER.phone;
  return idMatches && password === DUMMY_USER.password;
}
