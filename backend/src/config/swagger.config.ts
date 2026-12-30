
export const openApiSpec = {
  openapi: "3.0.3",

  info: {
    title: "Aura Luxe Modular E-Commerce API",
    version: "0.1.0",
    description:
      "Node.js + TypeScript + Express + Prisma (PostgreSQL) backend for Aura Luxe",
  },

  servers: [
    {
      url: "/",
      description: "Current server (avoids localhost vs 127.0.0.1 CORS mismatch)",
    },
    {
      url: "http://127.0.0.1:8000",
      description: "Local development server",
    },
  ],

  tags: [
    { name: "system", description: "System health APIs" },
    { name: "auth", description: "Authentication APIs" },
    { name: "dashboard", description: "Dashboard APIs" },
    { name: "Gift Cards", description: "Sovereign Gift Cards and Bespoke Vouchers APIs" },
  ],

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
          id_token: { type: "string", example: "eyJhbGciOi..." },
        },
      },

      RefreshTokenRequest: {
        type: "object",
        required: ["refresh_token"],
        properties: {
          refresh_token: { type: "string" },
        },
      },

      ForgotPasswordRequest: {
        type: "object",
        required: ["email"],
        properties: {
          email: { type: "string", format: "email", example: "client@auraluxe.com" },
        },
      },

      ResetValidateRequest: {
        type: "object",
        required: ["token"],
        properties: {
          token: { type: "string" },
        },
      },

      ResetPasswordRequest: {
        type: "object",
        required: ["token", "new_password", "confirm_password"],
        properties: {
          token: { type: "string" },
          new_password: { type: "string", minLength: 8 },
          confirm_password: { type: "string", minLength: 8 },
        },
      },

      OtpSendRequest: {
        type: "object",
        required: ["email"],
        properties: {
          email: { type: "string", format: "email" },
          purpose: {
            type: "string",
            enum: ["login", "register", "reset_password"],
            default: "login",
          },
        },
      },

      OtpVerifyRequest: {
        type: "object",
        required: ["email", "code"],
        properties: {
          email: { type: "string", format: "email" },
          purpose: {
            type: "string",
            enum: ["login", "register", "reset_password"],
            default: "login",
          },
          code: { type: "string", example: "123456" },
        },
      },

      TokenResponse: {
        type: "object",
        properties: {
          message: { type: "string", example: "Login successful." },
          access_token: { type: "string" },
          refresh_token: { type: "string" },
          token_type: { type: "string", example: "bearer" },
        },
      },
      FlightBookingRequest: {
        type: "object",
        required: ["flight_id", "seat_no"],
        properties: {
          flight_id: { type: "integer", minimum: 1 },
          seat_no: { type: "string", pattern: "^\\d{1,2}[A-K]$" },
          trip_type: { type: "string", enum: ["one_way"], default: "one_way" },
          ground_services: {
            type: "array",
            maxItems: 3,
            items: { type: "string", enum: ["chauffeur", "lounge_meet", "fast_track"] },
          },
        },
      },
      SubscriptionRequest: {
        type: "object",
        required: ["plan_id"],
        properties: {
          plan_id: { type: "integer", minimum: 1 },
          seats: { type: "integer", minimum: 1, maximum: 500, default: 1 },
        },
      },

      GiftCardPurchaseRequest: {
        type: "object",
        required: ["productId", "denominationId", "recipientName"],
        properties: {
          productId: { type: "integer", example: 1 },
          denominationId: { type: "integer", example: 1 },
          recipientName: { type: "string", example: "Rahul Sharma" },
          recipientEmail: {
            type: "string",
            format: "email",
            example: "rahul@example.com",
          },
          recipientPhone: { type: "string", example: "+919820012345" },
          giftingIntent: { type: "string", example: "birthday" },
          personalizedMessage: {
            type: "string",
            example: "Wishing you a wonderful birthday!",
          },
          deliveryMethod: {
            type: "string",
            enum: ["email", "sms"],
            default: "email",
          },
          scheduledDeliveryAt: {
            type: "string",
            format: "date-time",
          },
          paymentSource: { type: "string", example: "wallet" },
        },
      },

      GiftCardRedemptionRequest: {
        type: "object",
        required: ["voucherCode", "amount"],
        properties: {
          voucherCode: {
            type: "string",
            example: "SGV-12AB34CD56EF",
          },
          amount: {
            type: "number",
            example: 1000,
          },
          reference: {
            type: "string",
            example: "ORDER-1001",
          },
        },
      },
    },
  },

  paths: {
    "/api/v1/referrals/code": {
  get: {
    tags: ["Referrals"],
    summary: "Generate or retrieve referral code",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Referral code retrieved successfully" },
      "401": { description: "Unauthorized" },
    },
  },
},

"/api/v1/referrals/dashboard": {
  get: {
    tags: ["Referrals"],
    summary: "Get referral dashboard statistics",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Dashboard retrieved successfully" },
      "401": { description: "Unauthorized" },
    },
  },
},

"/api/v1/referrals/apply": {
  post: {
    tags: ["Referrals"],
    summary: "Apply referral code",
    security: [{ HTTPBearer: [] }],

    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["referralCode"],
            properties: {
              referralCode: {
                type: "string",
                example: "AURAVIP0123456789",
              },
            },
          },
        },
      },
    },

    responses: {
      "201": { description: "Referral applied successfully" },
      "400": { description: "Invalid referral code" },
      "401": { description: "Unauthorized" },
      "409": { description: "Duplicate referral" },
      "422": { description: "Validation error" },
    },
  },
},

"/api/v1/referrals/history": {
  get: {
    tags: ["Referrals"],
    summary: "Get referral history",
    security: [{ HTTPBearer: [] }],

    parameters: [
      {
        name: "page",
        in: "query",
        schema: {
          type: "integer",
          default: 1,
        },
      },
      {
        name: "limit",
        in: "query",
        schema: {
          type: "integer",
          default: 20,
        },
      },
      {
        name: "search",
        in: "query",
        schema: {
          type: "string",
        },
      },
      {
        name: "status",
        in: "query",
        schema: {
          type: "string",
          enum: ["PENDING", "APPROVED", "REJECTED"],
        },
      },
      {
        name: "rewardStatus",
        in: "query",
        schema: {
          type: "string",
          enum: ["PENDING", "CREDITED", "CANCELLED"],
        },
      },
    ],

    responses: {
      "200": { description: "Referral history retrieved" },
      "401": { description: "Unauthorized" },
      "422": { description: "Invalid query parameters" },
    },
  },
},

"/api/v1/referrals/rewards": {
  get: {
    tags: ["Referrals"],
    summary: "Get referral rewards",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Rewards retrieved successfully" },
      "401": { description: "Unauthorized" },
    },
  },
},

"/api/v1/referrals/admin/pending": {
  get: {
    tags: ["Referrals Admin"],
    summary: "Get all pending referrals",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Pending referrals retrieved" },
      "401": { description: "Unauthorized" },
      "403": { description: "Admin access required" },
    },
  },
},

"/api/v1/referrals/admin/{referralId}/approve": {
  patch: {
    tags: ["Referrals Admin"],
    summary: "Approve referral and create reward",
    security: [{ HTTPBearer: [] }],

    parameters: [
      {
        name: "referralId",
        in: "path",
        required: true,
        schema: {
          type: "string",
          format: "uuid",
        },
      },
    ],

    responses: {
      "200": { description: "Referral approved successfully" },
      "401": { description: "Unauthorized" },
      "403": { description: "Admin access required" },
      "404": { description: "Referral not found" },
      "409": { description: "Referral already reviewed" },
    },
  },
},

"/api/v1/referrals/admin/{referralId}/reject": {
  patch: {
    tags: ["Referrals Admin"],
    summary: "Reject referral application",
    security: [{ HTTPBearer: [] }],

    parameters: [
      {
        name: "referralId",
        in: "path",
        required: true,
        schema: {
          type: "string",
          format: "uuid",
        },
      },
    ],

    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["reason"],
            properties: {
              reason: {
                type: "string",
                example: "Eligibility conditions not met",
              },
            },
          },
        },
      },
    },

    responses: {
      "200": { description: "Referral rejected successfully" },
      "401": { description: "Unauthorized" },
      "403": { description: "Admin access required" },
      "404": { description: "Referral not found" },
      "409": { description: "Referral already reviewed" },
      "422": { description: "Validation error" },
    },
  },
},

    // SYSTEM
    "/api/v1/health": {
      get: {
        tags: ["system"],
        summary: "Health Check",
        responses: {
          "200": { description: "Backend and database are healthy" },
          "503": { description: "Database unavailable" },
        },
      },
    },

    // AUTH

    "/api/v1/auth/register": {
      post: {
        tags: ["auth"],
        summary: "Register User",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
            },
          },
        },
        responses: {
          "201": { description: "User registered successfully" },
          "409": { description: "Email already registered" },
          "422": { description: "Validation error" },
        },
      },
    },

    "/api/v1/auth/login": {
      post: {
        tags: ["auth"],
        summary: "Login User",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TokenResponse" },
              },
            },
          },
          "401": { description: "Invalid credentials" },
        },
      },
    },

    "/api/v1/auth/sso": {
      post: {
        tags: ["auth"],
        summary: "SSO Login",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SsoLoginRequest" },
            },
          },
        },
        responses: {
          "200": { description: "SSO login successful" },
          "401": { description: "Invalid SSO token" },
        },
      },
    },

    "/api/v1/auth/refresh": {
      post: {
        tags: ["auth"],
        summary: "Refresh Tokens",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RefreshTokenRequest" },
            },
          },
        },
        responses: {
          "200": { description: "Tokens refreshed" },
          "401": { description: "Invalid refresh token" },
        },
      },
    },

    "/api/v1/auth/logout": {
      post: {
        tags: ["auth"],
        summary: "Logout Current Session",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RefreshTokenRequest" },
            },
          },
        },
        responses: {
          "200": { description: "Logged out" },
          "401": { description: "Unauthorized" },
        },
      },
    },

    "/api/v1/auth/logout-all": {
      post: {
        tags: ["auth"],
        summary: "Logout All Sessions",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "All sessions closed" },
          "401": { description: "Unauthorized" },
        },
      },
    },

    "/api/v1/auth/forgot": {
      post: {
        tags: ["auth"],
        summary: "Forgot Password",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ForgotPasswordRequest" },
            },
          },
        },
        responses: {
          "200": { description: "Reset request processed" },
        },
      },
    },

    "/api/v1/auth/reset/validate": {
      post: {
        tags: ["auth"],
        summary: "Validate Reset Token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ResetValidateRequest" },
            },
          },
        },
        responses: {
          "200": { description: "Token valid" },
          "400": { description: "Invalid token" },
        },
      },
    },

    "/api/v1/auth/reset": {
      post: {
        tags: ["auth"],
        summary: "Reset Password",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ResetPasswordRequest" },
            },
          },
        },
        responses: {
          "200": { description: "Password reset successful" },
          "400": { description: "Invalid token" },
        },
      },
    },

    "/api/v1/auth/otp/send": {
      post: {
        tags: ["auth"],
        summary: "Send OTP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/OtpSendRequest" },
            },
          },
        },
        responses: {
          "200": { description: "OTP sent" },
        },
      },
    },

    "/api/v1/auth/otp/verify": {
      post: {
        tags: ["auth"],
        summary: "Verify OTP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/OtpVerifyRequest" },
            },
          },
        },
        responses: {
          "200": { description: "OTP verified" },
          "401": { description: "Invalid OTP" },
        },
      },
    },

    "/api/v1/auth/me": {
      get: {
        tags: ["auth"],
        summary: "Get Current User",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Current user returned" },
          "401": { description: "Unauthorized" },
        },
      },
    },

    // DASHBOARD

    "/api/v1/dashboard": {
      get: {
        tags: ["dashboard"],
        summary: "Get Dashboard KPIs and Activity",
        security: [{ HTTPBearer: [] }],
        parameters: [
          {
            name: "category",
            in: "query",
            schema: {
              type: "string",
              enum: ["All", "Transfers", "Merchant", "Investments"],
              default: "All",
            },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
          },
          {
            name: "offset",
            in: "query",
            schema: { type: "integer", minimum: 0, default: 0 },
          },
        ],
        responses: {
          "200": { description: "Dashboard data returned" },
          "401": { description: "Unauthorized" },
        },
      },
    },

    // GIFT CARD CATALOGUE

    "/api/v1/gift-cards/brands": {
      get: {
        tags: ["Gift Cards"],
        summary: "Get All Gift Card Brands",
        responses: {
          "200": { description: "Brands retrieved successfully" },
        },
      },
    },

    "/api/v1/gift-cards/categories": {
      get: {
        tags: ["Gift Cards"],
        summary: "Get All Gift Card Categories",
        responses: {
          "200": { description: "Categories retrieved successfully" },
        },
      },
    },

    "/api/v1/gift-cards/products": {
      get: {
        tags: ["Gift Cards"],
        summary: "Get Gift Card Products",
        responses: {
          "200": { description: "Products retrieved successfully" },
        },
      },
    },

    "/api/v1/gift-cards/products/{id}": {
      get: {
        tags: ["Gift Cards"],
        summary: "Get Gift Card Product Details",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": { description: "Product details retrieved" },
          "404": { description: "Product not found" },
        },
      },
    },

    "/api/v1/gift-cards/products/{productId}/denominations": {
      get: {
        tags: ["Gift Cards"],
        summary: "Get Gift Card Denominations",
        parameters: [
          {
            name: "productId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": { description: "Denominations retrieved" },
        },
      },
    },

    // GIFT CARD PURCHASE

    "/api/v1/gift-cards/purchases": {
      post: {
        tags: ["Gift Cards"],
        summary: "Purchase Gift Card",
        description: "Creates a gift card purchase for the authenticated customer.",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/GiftCardPurchaseRequest" },
            },
          },
        },
        responses: {
          "201": { description: "Purchase created" },
          "401": { description: "Unauthorized" },
          "422": { description: "Validation error" },
        },
      },
    },

    "/api/v1/gift-cards/my-purchases": {
      get: {
        tags: ["Gift Cards"],
        summary: "Get My Gift Card Purchases",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Purchase history retrieved" },
          "401": { description: "Unauthorized" },
        },
      },
    },

    "/api/v1/gift-cards/my-vouchers": {
      get: {
        tags: ["Gift Cards"],
        summary: "Get My Gift Card Vouchers",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Vouchers retrieved" },
          "401": { description: "Unauthorized" },
        },
      },
    },

    "/api/v1/gift-cards/portfolio-summary": {
      get: {
        tags: ["Gift Cards"],
        summary: "Get Gift Card Portfolio Summary",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Portfolio summary retrieved" },
          "401": { description: "Unauthorized" },
        },
      },
    },

    "/api/v1/gift-cards/redeem": {
      post: {
        tags: ["Gift Cards"],
        summary: "Redeem Gift Card Voucher",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/GiftCardRedemptionRequest" },
            },
          },
        },
        responses: {
          "200": {
            description:
              "Voucher redeemed or prior redemption returned for an identical reference",
          },
          "400": {
            description: "Invalid amount, expired voucher, or voucher already redeemed",
          },
          "401": { description: "Unauthorized" },
          "404": { description: "Voucher is unavailable or not found" },
          "409": {
            description: "Reference was already used for a different redemption amount",
          },
        },
      },
    },
    "/api/v1/support/tickets": {
      get: {
        tags: ["support"],
        summary: "List Support Tickets",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "status", in: "query", required: false, schema: { type: "string", enum: ["Open", "In Progress", "Resolved"] } },
          { name: "priority", in: "query", required: false, schema: { type: "string", enum: ["High / Urgent", "Medium", "Low"] } },
          { name: "search", in: "query", required: false, schema: { type: "string" } },
          { name: "limit", in: "query", required: false, schema: { type: "integer", default: 50 } },
          { name: "offset", in: "query", required: false, schema: { type: "integer", default: 0 } },
        ],
        responses: { "200": { description: "Ticket list." }, "401": { description: "Unauthorized" } },
      },
      post: {
        tags: ["support"],
        summary: "Create Support Ticket",
    "/api/v1/bank-accounts": {
      get: {
        tags: ["bank-accounts"],
        summary: "List linked bank accounts",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Linked bank accounts returned with masked account numbers." },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["bank-accounts"],
        summary: "Link a bank account",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["subject", "category"],
                properties: {
                  subject: { type: "string" },
                  category: { type: "string" },
                  priority: { type: "string", enum: ["High / Urgent", "Medium", "Low"] },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Ticket created." }, "401": { description: "Unauthorized" }, "422": { description: "Validation Error" } },
      },
    },
    "/api/v1/support/tickets/{id}/escalate": {
      patch: {
        tags: ["support"],
        summary: "Escalate Support Ticket (URL-encode # as %23)",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "204": { description: "Escalated." }, "403": { description: "Forbidden" }, "404": { description: "Not found" } },
      },
    },
    "/api/v1/support/tickets/{id}/messages": {
      get: {
        tags: ["support"],
        summary: "List Ticket Messages",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Messages list." }, "403": { description: "Forbidden" }, "404": { description: "Not found" } },
      },
      post: {
        tags: ["support"],
        summary: "Send Ticket Message",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["text"],
                properties: { text: { type: "string" }, file_name: { type: "string" }, note: { type: "string" } },
              },
            },
          },
        },
        responses: { "201": { description: "Message sent." }, "403": { description: "Forbidden" }, "404": { description: "Not found" } },
      },
    },
    "/api/v1/support/audit-log": {
      get: {
        tags: ["support"],
        summary: "List Support Ticket Audit Log",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Audit log entries." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/bank-accounts/balances": {
      get: {
        tags: ["bank-accounts"],
        summary: "Get wallet and bank account balances",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Balances returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/bank-accounts/{id}/primary": {
      patch: {
        tags: ["bank-accounts"],
        summary: "Set a linked bank account as primary",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", maxLength: 36 } },
        ],
        responses: {
          "200": { description: "Primary bank account updated." },
          "401": { description: "Unauthorized" },
          "404": { description: "Bank account not found." },
          "422": { description: "Invalid account id." },
        },
      },
    },
    "/api/v1/bank-accounts/{id}": {
      delete: {
        tags: ["bank-accounts"],
        summary: "Unlink a bank account",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", maxLength: 36 } },
        ],
        responses: {
          "204": { description: "Bank account unlinked." },
          "401": { description: "Unauthorized" },
          "404": { description: "Bank account not found." },
          "409": { description: "Cannot unlink the primary account while it has an active mandate." },
          "422": { description: "Invalid account id." },
        },
      },
    },
    "/api/v1/flights": {
      get: {
        tags: ["flights"],
        summary: "Search available flights",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "origin", in: "query", required: true, schema: { type: "string", pattern: "^[A-Z]{3}$" } },
          { name: "destination", in: "query", required: true, schema: { type: "string", pattern: "^[A-Z]{3}$" } },
          { name: "date", in: "query", required: true, schema: { type: "string", format: "date" } },
          { name: "cabin", in: "query", required: false, schema: { type: "string", enum: ["first_suite", "business", "premium_jet"], default: "first_suite" } },
          { name: "sort", in: "query", required: false, schema: { type: "string", enum: ["fastest", "cheapest"], default: "fastest" } },
        ],
        responses: {
          "200": { description: "Available flights returned." },
          "401": { description: "Unauthorized" },
          "422": { description: "Invalid search parameters." },
        },
      },
    },
    "/api/v1/flights/fare-calendar": {
      get: {
        tags: ["flights"],
        summary: "Get flight fares by date",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "origin", in: "query", required: true, schema: { type: "string", pattern: "^[A-Z]{3}$" } },
          { name: "destination", in: "query", required: true, schema: { type: "string", pattern: "^[A-Z]{3}$" } },
          { name: "from", in: "query", required: true, schema: { type: "string", format: "date" } },
          { name: "cabin", in: "query", required: true, schema: { type: "string", enum: ["first_suite", "business", "premium_jet"] } },
        ],
        responses: {
          "200": { description: "Fare calendar returned." },
          "401": { description: "Unauthorized" },
          "422": { description: "Invalid calendar parameters." },
        },
      },
    },
    "/api/v1/flights/bookings": {
      get: {
        tags: ["flights"],
        summary: "List the current user's flight bookings",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Flight bookings returned." },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["flights"],
        summary: "Book a flight",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "Idempotency-Key", in: "header", required: true, schema: { type: "string", minLength: 8, maxLength: 64, pattern: "^[A-Za-z0-9-]+$" } },
        ],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/FlightBookingRequest" } } },
        },
        responses: {
          "201": { description: "Flight booking created." },
          "200": { description: "Previously completed booking returned." },
          "401": { description: "Unauthorized" },
          "409": { description: "Seat is unavailable." },
          "422": { description: "Invalid booking request." },
        },
      },
    },
    "/api/v1/flights/{id}/seats": {
      get: {
        tags: ["flights"],
        summary: "Get available seats for a flight",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } },
        ],
        responses: {
          "200": { description: "Available seats returned." },
          "401": { description: "Unauthorized" },
          "404": { description: "Flight not found." },
          "422": { description: "Invalid flight id." },
        },
      },
    },
    "/api/v1/subscriptions/plans": {
      get: {
        tags: ["subscriptions"],
        summary: "List available subscription plans",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Subscription plans returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/subscriptions": {
      get: {
        tags: ["subscriptions"],
        summary: "List the current user's subscriptions",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Subscriptions returned." },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["subscriptions"],
        summary: "Subscribe to a plan",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "Idempotency-Key", in: "header", required: true, schema: { type: "string", minLength: 8, maxLength: 64, pattern: "^[A-Za-z0-9-]+$" } },
        ],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/SubscriptionRequest" } } },
        },
        responses: {
          "201": { description: "Subscription created." },
          "200": { description: "Previously completed subscription returned." },
          "401": { description: "Unauthorized" },
          "422": { description: "Invalid subscription request." },
        },
      },
    },
  },
  },
  },
};
