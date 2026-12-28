export interface PersonalAccessInfo {
  fullName: string;
  email: string;
  phone: string;
  pan: string;
  address: string;
  lastSynced: string;
}

export const SAMPLE_PERSONAL_ACCESS_INFO: PersonalAccessInfo = {
  fullName: "Vikramaditya Singhania",
  email: "vikramaditya@singhaniaholdings.com",
  phone: "+91 98201 88921",
  pan: "AAACS8821K",
  address: "82 Altamount Road, Mumbai, Maharashtra 400026",
  lastSynced: "Today at 10:14 AM IST",
};