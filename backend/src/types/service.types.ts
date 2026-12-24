
export interface UpdateProfileInput {
  fullName?: string;
  displayName?: string | null;
  title?: string | null;
  phone?: string | null;
}

export interface UpdateCredentialsInput {
  email?: string | null;
  phone?: string | null;
}

export interface ServiceUser {
  userId: string;
}

export interface ServiceProfile {
  userId: string;
  fullName: string;
  displayName: string | null;
  title: string | null;
  email: string | null;
  phone: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  role: string;
  status: string;
  createdAt: Date;
}

export interface ServiceMembership {
  membershipTierCode: string | null;
  kycTierLevel: number;
  kycStatus: string;
  status: string;
}
