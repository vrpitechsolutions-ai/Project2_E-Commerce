export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Aura Luxe Modular E-Commerce API",
    version: "0.1.0",
    description: "Node.js + TypeScript + Express + Prisma (PostgreSQL) backend for Aura Luxe",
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
        properties: { refresh_token: { type: "string" } },
      },
      ForgotPasswordRequest: {
        type: "object",
        required: ["email"],
        properties: { email: { type: "string", format: "email", example: "client@auraluxe.com" } },
      },
      ResetValidateRequest: {
        type: "object",
        required: ["token"],
        properties: { token: { type: "string" } },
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
          purpose: { type: "string", enum: ["login", "register", "reset_password"], default: "login" },
        },
      },
      OtpVerifyRequest: {
        type: "object",
        required: ["email", "code"],
        properties: {
          email: { type: "string", format: "email" },
          purpose: { type: "string", enum: ["login", "register", "reset_password"], default: "login" },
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
    "/api/v1/health": {
      get: { tags: ["system"], summary: "Health", responses: { "200": { description: "Successful Response" } } },
    },
    "/api/v1/auth/register": {
      post: {
        tags: ["auth"],
        summary: "Register",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterRequest" } } } },
        responses: {
          "201": { description: "Successful Response", content: { "application/json": { schema: { $ref: "#/components/schemas/TokenResponse" } } } },
          "409": { description: "Email is already registered." },
          "422": { description: "Validation Error" },
        },
      },
    },
    "/api/v1/auth/login": {
      post: {
        tags: ["auth"],
        summary: "Login",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } } },
        responses: {
          "200": { description: "Successful Response", content: { "application/json": { schema: { $ref: "#/components/schemas/TokenResponse" } } } },
          "401": { description: "Invalid email or password." },
          "423": { description: "Account locked temporarily." },
        },
      },
    },
    "/api/v1/auth/sso": {
      post: {
        tags: ["auth"],
        summary: "SSO Login",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/SsoLoginRequest" } } } },
        responses: {
          "200": { description: "Successful Response", content: { "application/json": { schema: { $ref: "#/components/schemas/TokenResponse" } } } },
          "401": { description: "Invalid or expired SSO token." },
        },
      },
    },
    "/api/v1/auth/refresh": {
      post: {
        tags: ["auth"],
        summary: "Refresh Tokens",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/RefreshTokenRequest" } } } },
        responses: {
          "200": { description: "Successful Response", content: { "application/json": { schema: { $ref: "#/components/schemas/TokenResponse" } } } },
          "401": { description: "Invalid or revoked refresh token." },
        },
      },
    },
    "/api/v1/auth/logout": {
      post: {
        tags: ["auth"],
        summary: "Logout Current Session",
        security: [{ HTTPBearer: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/RefreshTokenRequest" } } } },
        responses: { "200": { description: "Signed out." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/auth/logout-all": {
      post: {
        tags: ["auth"],
        summary: "Logout All Sessions",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Signed out of all sessions." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/auth/forgot": {
      post: {
        tags: ["auth"],
        summary: "Request Password Reset",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ForgotPasswordRequest" } } } },
        responses: { "200": { description: "Generic reset response." }, "422": { description: "Validation Error" } },
      },
    },
    "/api/v1/auth/reset/validate": {
      post: {
        tags: ["auth"],
        summary: "Validate Reset Token",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ResetValidateRequest" } } } },
        responses: { "200": { description: "Valid token." }, "400": { description: "Invalid or expired reset link." } },
      },
    },
    "/api/v1/auth/reset": {
      post: {
        tags: ["auth"],
        summary: "Confirm Password Reset",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ResetPasswordRequest" } } } },
        responses: { "200": { description: "Password updated." }, "400": { description: "Invalid token." }, "422": { description: "Validation Error" } },
      },
    },
    "/api/v1/auth/otp/send": {
      post: {
        tags: ["auth"],
        summary: "Send 6-Digit OTP",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/OtpSendRequest" } } } },
        responses: { "200": { description: "OTP issued." } },
      },
    },
    "/api/v1/auth/otp/verify": {
      post: {
        tags: ["auth"],
        summary: "Verify 6-Digit OTP",
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/OtpVerifyRequest" } } } },
        responses: { "200": { description: "OTP verified." }, "401": { description: "Invalid or expired OTP." } },
      },
    },
    "/api/v1/auth/me": {
      get: {
        tags: ["auth"],
        summary: "Me",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Successful Response" }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/dashboard": {
      get: {
        tags: ["dashboard"],
        summary: "Get Dashboard KPIs, Membership, Spending Analytics & Activity",
        security: [{ HTTPBearer: [] }],
        parameters: [
          {
            name: "category",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["All", "Transfers", "Merchant", "Investments"], default: "All" },
          },
          { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: 50, default: 10 } },
          { name: "offset", in: "query", required: false, schema: { type: "integer", minimum: 0, default: 0 } },
        ],
        responses: {
          "200": { description: "Dashboard summary returned." },
          "401": { description: "Unauthorized" },
          "422": { description: "Invalid query parameters." },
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
    "/api/v1/bills/categories": {
      get: {
        tags: ["bills"],
        summary: "List bill categories",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Bill categories returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/bills/billers": {
      get: {
        tags: ["bills"],
        summary: "List billers",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "q", in: "query", schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "Billers returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/bills/fetch": {
      post: {
        tags: ["bills"],
        summary: "Fetch a saved bill",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["biller_id", "consumer_number"],
                properties: {
                  biller_id: { type: "integer", minimum: 1 },
                  consumer_number: { type: "string", minLength: 4, maxLength: 30 },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Bill returned." },
          "401": { description: "Unauthorized" },
          "404": { description: "No unpaid bill found for this consumer number." },
          "422": { description: "Validation error" },
        },
      },
    },
    "/api/v1/bills/upcoming": {
      get: {
        tags: ["bills"],
        summary: "List upcoming unpaid bills",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Upcoming bills returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/bills/history": {
      get: {
        tags: ["bills"],
        summary: "List bill payment history",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Bill history returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/bills/autopay": {
      get: {
        tags: ["bills"],
        summary: "Get bill autopay settings",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Autopay settings returned." },
          "401": { description: "Unauthorized" },
        },
      },
      put: {
        tags: ["bills"],
        summary: "Update bill autopay settings",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["enabled", "limit_paise"],
                properties: {
                  enabled: { type: "boolean" },
                  limit_paise: { type: "integer", minimum: 100, maximum: 1000000000 },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Autopay settings updated." },
          "401": { description: "Unauthorized" },
          "422": { description: "Validation error" },
        },
      },
    },
    "/api/v1/bills/{id}/pay": {
      post: {
        tags: ["bills"],
        summary: "Pay a bill",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } },
          { name: "Idempotency-Key", in: "header", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "Bill payment completed." },
          "401": { description: "Unauthorized" },
          "402": { description: "Insufficient wallet balance." },
          "404": { description: "Bill not found." },
          "409": { description: "Bill cannot be paid in its current state." },
          "422": { description: "Validation error" },
        },
      },
    },
    "/api/v1/bills/recharges/operators": {
      get: {
        tags: ["bills"],
        summary: "List recharge operators",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "type", in: "query", required: false, schema: { type: "string", enum: ["mobile", "dth", "esim"] } },
        ],
        responses: {
          "200": { description: "Recharge operators returned." },
          "401": { description: "Unauthorized" },
          "422": { description: "Invalid operator query." },
        },
      },
    },
    "/api/v1/bills/recharges/lines": {
      get: {
        tags: ["bills"],
        summary: "List saved recharge lines",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Recharge lines returned." },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["bills"],
        summary: "Add a recharge line",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["label", "identifier", "line_type", "operator_id"],
                properties: {
                  label: { type: "string", minLength: 2, maxLength: 60 },
                  identifier: { type: "string", pattern: "^\\+?\\d{8,15}$" },
                  line_type: { type: "string", enum: ["mobile", "dth", "esim"] },
                  operator_id: { type: "integer", minimum: 1 },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Recharge line added." },
          "401": { description: "Unauthorized" },
          "422": { description: "Validation error." },
        },
      },
    },
    "/api/v1/bills/recharges/lines/{id}": {
      patch: {
        tags: ["bills"],
        summary: "Change a recharge line operator",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["operator_id"],
                properties: {
                  operator_id: { type: "integer", minimum: 1 },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Recharge line operator updated." },
          "401": { description: "Unauthorized" },
          "404": { description: "Recharge line not found." },
          "422": { description: "Validation error." },
        },
      },
    },
    "/api/v1/bills/recharges/plans": {
      get: {
        tags: ["bills"],
        summary: "List recharge plans",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "line_id", in: "query", required: true, schema: { type: "integer", minimum: 1 } },
          { name: "tab", in: "query", required: false, schema: { type: "string", enum: ["popular", "data_booster", "unlimited", "roaming", "addon"] } },
          { name: "tag", in: "query", required: false, schema: { type: "string", maxLength: 20 } },
          { name: "q", in: "query", required: false, schema: { type: "string", maxLength: 40 } },
          { name: "sort", in: "query", required: false, schema: { type: "string", enum: ["validity", "price"], default: "validity" } },
        ],
        responses: {
          "200": { description: "Recharge plans returned." },
          "401": { description: "Unauthorized" },
          "422": { description: "Invalid plan query." },
        },
      },
    },
    "/api/v1/bills/recharges/quote": {
      post: {
        tags: ["bills"],
        summary: "Quote a recharge",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["line_id", "plan_id"],
                properties: {
                  line_id: { type: "integer", minimum: 1 },
                  plan_id: { type: "integer", minimum: 1 },
                  coupon_code: { type: "string", pattern: "^[A-Z0-9_]{3,30}$" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Recharge quote returned." },
          "401": { description: "Unauthorized" },
          "422": { description: "Invalid recharge quote." },
        },
      },
    },
    "/api/v1/bills/recharges": {
      get: {
        tags: ["bills"],
        summary: "List recharge history",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Recharge history returned." },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["bills"],
        summary: "Pay for a recharge",
        security: [{ HTTPBearer: [] }],
        parameters: [
          { name: "Idempotency-Key", in: "header", required: true, schema: { type: "string", minLength: 8, maxLength: 64, pattern: "^[A-Za-z0-9-]+$" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["line_id", "plan_id"],
                properties: {
                  line_id: { type: "integer", minimum: 1 },
                  plan_id: { type: "integer", minimum: 1 },
                  coupon_code: { type: "string", pattern: "^[A-Z0-9_]{3,30}$" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Recharge completed." },
          "401": { description: "Unauthorized" },
          "402": { description: "Insufficient wallet balance." },
          "409": { description: "Recharge request already completed or is invalid." },
          "422": { description: "Invalid recharge request." },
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
