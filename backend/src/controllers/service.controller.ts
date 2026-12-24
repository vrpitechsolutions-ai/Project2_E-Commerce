
import type {
  Request,
  Response,
  NextFunction
} from "express";

import { ServiceService } from "../services/service.service";

import {
  updateProfileSchema,
  updateCredentialsSchema
} from "../validators/service.validator";

export class ServiceController {
  constructor(private readonly service: ServiceService) {}

  private getUserId(req: Request): string {
    if (!req.currentUser?.userId) {
      throw new Error("Authenticated user ID not found");
    }

    return req.currentUser.userId;
  }

  // GET /services/profile
  getProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = await this.service.getProfile(
        this.getUserId(req)
      );

      return res.status(200).json({
        success: true,
        message: "Profile retrieved successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };

  // PUT /services/profile
  updateProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const parsed = updateProfileSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid profile information",
          errors: parsed.error.flatten()
        });
      }

      const data = await this.service.updateProfile(
        this.getUserId(req),
        parsed.data
      );

      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /services/credentials
  getCredentials = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = await this.service.getCredentials(
        this.getUserId(req)
      );

      return res.status(200).json({
        success: true,
        message: "Credentials retrieved successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };

  // PUT /services/credentials
  updateCredentials = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const parsed = updateCredentialsSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid credentials",
          errors: parsed.error.flatten()
        });
      }

      const data = await this.service.updateCredentials(
        this.getUserId(req),
        parsed.data
      );

      return res.status(200).json({
        success: true,
        message: "Credentials updated. Verification may be required.",
        data
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /services/membership
  getMembership = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = await this.service.getMembership(
        this.getUserId(req)
      );

      return res.status(200).json({
        success: true,
        message: "Membership information retrieved successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /services/security
  getSecurity = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = await this.service.getSecurity(
        this.getUserId(req)
      );

      return res.status(200).json({
        success: true,
        message: "Security information retrieved successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };

  // DELETE /services/security/sessions/:sessionId
  revokeSession = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const sessionId = req.params.sessionId;

      if (!sessionId) {
        return res.status(400).json({
          success: false,
          message: "Session ID is required"
        });
      }

      // Validate UUID format
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

      if (!uuidRegex.test(sessionId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid session ID format"
        });
      }

      const data = await this.service.revokeSession(
        this.getUserId(req),
        sessionId
      );

      if (!data.revoked) {
        return res.status(404).json({
          success: false,
          message: "Session not found or already revoked",
          data
        });
      }

      return res.status(200).json({
        success: true,
        message: "Session revoked successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };
}
