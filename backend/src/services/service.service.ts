
import { ServiceRepository } from "../repositories/service.repository";

import type {
  UpdateProfileInput,
  UpdateCredentialsInput
} from "../types/service.types";

export class ServiceService {
  constructor(private readonly repository: ServiceRepository) {}

  // Get profile
  async getProfile(userId: string) {
    const profile = await this.repository.getProfile(userId);

    if (!profile) {
      throw new Error("User profile not found");
    }

    return profile;
  }

  // Update profile
  async updateProfile(
    userId: string,
    data: UpdateProfileInput
  ) {
    return this.repository.updateProfile(userId, data);
  }

  // Get credentials
  async getCredentials(userId: string) {
    const credentials = await this.repository.getCredentials(userId);

    if (!credentials) {
      throw new Error("User credentials not found");
    }

    return credentials;
  }

  // Update credentials
  async updateCredentials(
    userId: string,
    data: UpdateCredentialsInput
  ) {
    return this.repository.updateCredentials(userId, data);
  }

  // Get membership and KYC information
  async getMembership(userId: string) {
    const membership = await this.repository.getMembership(userId);

    if (!membership) {
      throw new Error("Membership information not found");
    }

    return membership;
  }

  // Get security overview
  async getSecurity(userId: string) {
    return this.repository.getSecurity(userId);
  }

  // Revoke session
  async revokeSession(userId: string, sessionId: string) {
    return this.repository.revokeSession(userId, sessionId);
  }
}
