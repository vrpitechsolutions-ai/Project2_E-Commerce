export type Identifier =
  | { type: "email"; email: string }
  | { type: "phone"; countryCode: string; phone: string };

export type IdentifierMethod = "mobile" | "email";

export interface IdentifierValue {
  method: IdentifierMethod;
  countryCode: string;
  value: string;
}
