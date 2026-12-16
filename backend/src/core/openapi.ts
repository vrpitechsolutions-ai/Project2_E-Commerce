export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Aura Luxe Modular E-Commerce API",
    version: "0.1.0",
    description: "Node.js + TypeScript + Express + Prisma backend for Aura Luxe",
  },
  components: {
    securitySchemes: {
      HTTPBearer: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      RegisterRequest: {
        type: "object",
        required: ["full_name", "email", "password"],
        properties: {
          full_name: { type: "string", example: "Kiran Shivu" },
          email: { type: "string", format: "email", example: "kiran@auraluxe.com" },
          password: { type: "string", minLength: 8, example: "Password123" },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "client@auraluxe.com" },
          password: { type: "string", example: "StrongPassword123" },
        },
      },
      SsoLoginRequest: {
        type: "object",
        required: ["provider", "id_token"],
        properties: {
          provider: { type: "string", enum: ["google", "apple"], example: "google" },
          id_token: { type: "string", example: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..." },
        },
      },
      RefreshTokenRequest: {
        type: "object",
        required: ["refresh_token"],
        properties: {
          refresh_token: { type: "string" },
        },
      },
      TokenResponse: {
        type: "object",
        properties: {
          access_token: { type: "string" },
          refresh_token: { type: "string" },
          token_type: { type: "string", example: "bearer" },
        },
      },
    },
  },
  paths: {
    "/api/v1/health": {
      get: {
        tags: ["system"],
        summary: "Health",
        responses: { "200": { description: "Successful Response" } },
      },
    },
    "/api/v1/auth/register": {
      post: {
        tags: ["auth"],
        summary: "Register",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterRequest" } } },
        },
        responses: {
          "201": {
            description: "Successful Response",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TokenResponse" } } },
          },
          "409": { description: "Email is already registered." },
          "422": { description: "Validation Error" },
        },
      },
    },
    "/api/v1/auth/login": {
      post: {
        tags: ["auth"],
        summary: "Login",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } },
        },
        responses: {
          "200": {
            description: "Successful Response",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TokenResponse" } } },
          },
          "401": { description: "Invalid email or password." },
          "422": { description: "Validation Error" },
        },
      },
    },
    "/api/v1/auth/sso": {
      post: {
        tags: ["auth"],
        summary: "Sso Login",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SsoLoginRequest" } } },
        },
        responses: {
          "200": {
            description: "Successful Response",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TokenResponse" } } },
          },
          "401": { description: "Invalid or expired SSO token." },
          "422": { description: "Validation Error" },
        },
      },
    },
    "/api/v1/auth/refresh": {
      post: {
        tags: ["auth"],
        summary: "Refresh Tokens",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/RefreshTokenRequest" } } },
        },
        responses: {
          "200": {
            description: "Successful Response",
            content: { "application/json": { schema: { $ref: "#/components/schemas/TokenResponse" } } },
          },
          "401": { description: "Invalid refresh token." },
        },
      },
    },
    "/api/v1/auth/me": {
      get: {
        tags: ["auth"],
        summary: "Me",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Successful Response" },
          "401": { description: "Unauthorized" },
        },
      },
    },
  },
};
