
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
    "/api/v1/ott/catalog": {
      get: {
        tags: ["ott"],
        summary: "Get dynamic OTT plans, bundles, add-ons, cycles, filter tabs, and featured coupon",
        parameters: [
          { name: "cycle", in: "query", schema: { type: "string", enum: ["monthly", "quarterly", "yearly"], default: "yearly" } },
          { name: "category", in: "query", schema: { type: "string", enum: ["all", "intelligence", "media"], default: "all" } },
        ],
        responses: {
          "200": { description: "OTT catalog returned." },
          "422": { description: "Invalid query parameters." },
        },
      },
    },
    "/api/v1/ott/summary": {
      get: {
        tags: ["ott"],
        summary: "Get OTT header KPIs (assigned seats, vault direct debit, active cards, cart count)",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "OTT user summary returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/ott/subscriptions": {
      get: {
        tags: ["ott"],
        summary: "List user's OTT subscriptions",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "User subscriptions returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/ott/subscriptions/{id}/auto-renew": {
      patch: {
        tags: ["ott"],
        summary: "Toggle auto-renew on a subscription",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["auto_renew"],
                properties: { auto_renew: { type: "boolean" } },
              },
            },
          },
        },
        responses: {
          "200": { description: "Auto-renew updated." },
          "401": { description: "Unauthorized" },
          "404": { description: "Subscription not found." },
        },
      },
    },
    "/api/v1/ott/coupons/validate": {
      post: {
        tags: ["ott"],
        summary: "Validate a privilege voucher/coupon against a selected plan",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["code", "productId"],
                properties: {
                  code: { type: "string", example: "PATRON_ELITE_10" },
                  productId: { type: "integer", example: 1 },
                  billingCycle: { type: "string", enum: ["monthly", "quarterly", "yearly"], default: "yearly" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Coupon valid and discount calculated." },
          "400": { description: "Coupon not applicable or expired." },
          "404": { description: "Coupon or product not found." },
        },
      },
    },
    "/api/v1/ott/bespoke-request": {
      post: {
        tags: ["ott"],
        summary: "Submit a bespoke corporate suite request",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  notes: { type: "string" },
                  estimatedSeats: { type: "integer" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Request logged." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/cart": {
      get: {
        tags: ["cart"],
        summary: "Get current user's cart items and subtotal",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Cart returned." }, "401": { description: "Unauthorized" } },
      },
      post: {
        tags: ["cart"],
        summary: "Add a product/plan/bundle to the cart (server resolves price from DB)",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  productId: { type: "integer" },
                  sku: { type: "string", example: "OTT-BBG-PRO" },
                  billingCycle: { type: "string", enum: ["monthly", "quarterly", "yearly"], default: "yearly" },
                  quantity: { type: "integer", default: 1 },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Item added." }, "404": { description: "Product not found." } },
      },
      delete: {
        tags: ["cart"],
        summary: "Clear current user's cart",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Cart cleared." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/cart/{id}": {
      patch: {
        tags: ["cart"],
        summary: "Update quantity of a cart item",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["quantity"],
                properties: { quantity: { type: "integer", minimum: 1, maximum: 100 } },
              },
            },
          },
        },
        responses: { "200": { description: "Cart item updated." }, "404": { description: "Not found." } },
      },
      delete: {
        tags: ["cart"],
        summary: "Remove a cart item",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Cart item removed." }, "404": { description: "Not found." } },
      },
    },
    "/api/v1/cart/quote": {
      post: {
        tags: ["cart"],
        summary: "Calculate server-side Custody Ledger Order Summary quote",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["productId"],
                properties: {
                  productId: { type: "integer" },
                  billingCycle: { type: "string", enum: ["monthly", "quarterly", "yearly"], default: "yearly" },
                  addonIds: { type: "array", items: { type: "integer" } },
                  couponCode: { type: "string", example: "PATRON_ELITE_10" },
                },
              },
            },
          },
        },
        responses: { "200": { description: "Quote breakdown returned." }, "404": { description: "Plan or coupon not found." } },
      },
    },
    "/api/v1/orders/ott-checkout": {
      post: {
        tags: ["orders"],
        summary: "Confirm and create an OTT subscription order + active subscription + ledger entry",
        security: [{ HTTPBearer: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["productId"],
                properties: {
                  productId: { type: "integer" },
                  billingCycle: { type: "string", enum: ["monthly", "quarterly", "yearly"], default: "yearly" },
                  addonIds: { type: "array", items: { type: "integer" } },
                  couponCode: { type: "string", example: "PATRON_ELITE_10" },
                  clearCart: { type: "boolean", default: false },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Order and subscription created." }, "400": { description: "Validation or coupon error." }, "404": { description: "Product or coupon not found." } },
      },
    },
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
"/api/v1/treasury/wallet": {
  get: {
    tags: ["Treasury"],
    summary: "Get wallet balance",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Wallet details retrieved" },
      "401": { description: "Unauthorized" }
    }
  }
},

"/api/v1/treasury/add-money": {
  post: {
    tags: ["Treasury"],
    summary: "Simulate adding money to wallet",
    security: [{ HTTPBearer: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: {
              amount: { type: "number", example: 1000 },
              description: { type: "string", example: "Test deposit" },
              fundingSourceId: { type: "integer", example: 1 },
              reference: { type: "string", example: "UTR-HDFC123456" },
              idempotencyKey: { type: "string", example: "idem-deposit-001" }
            },
            required: ["amount"]
          }
        }
      }
    },
    responses: {
      "200": { description: "Idempotent replay of completed deposit" },
      "201": { description: "Simulated deposit completed" },
      "401": { description: "Unauthorized" }
    }
  }
},

"/api/v1/treasury/withdraw": {
  post: {
    tags: ["Treasury"],
    summary: "Simulate wallet withdrawal",
    security: [{ HTTPBearer: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: {
              amount: { type: "number", example: 200 },
              description: { type: "string", example: "Test withdrawal" },
              fundingSourceId: { type: "integer", example: 1 },
              reference: { type: "string", example: "UTR-WD123456" },
              idempotencyKey: { type: "string", example: "idem-withdraw-001" }
            },
            required: ["amount"]
          }
        }
      }
    },
    responses: {
      "200": { description: "Simulated withdrawal completed" },
      "401": { description: "Unauthorized" }
    }
  }
},

"/api/v1/treasury/transactions": {
  get: {
    tags: ["Treasury"],
    summary: "Get filtered and paginated transaction history",
    security: [{ HTTPBearer: [] }],
    parameters: [
      { name: "type", in: "query", schema: { type: "string", enum: ["ALL", "ADDED", "SPENT", "CASHBACK"], default: "ALL" } },
      { name: "search", in: "query", schema: { type: "string" } },
      { name: "page", in: "query", schema: { type: "integer", default: 1 } },
      { name: "limit", in: "query", schema: { type: "integer", default: 20 } }
    ],
    responses: {
      "200": { description: "Transaction history retrieved with pagination" }
    }
  }
},

"/api/v1/treasury/transactions/export": {
  get: {
    tags: ["Treasury"],
    summary: "Export treasury transactions as CSV statement",
    security: [{ HTTPBearer: [] }],
    parameters: [
      { name: "type", in: "query", schema: { type: "string", enum: ["ALL", "ADDED", "SPENT", "CASHBACK"], default: "ALL" } },
      { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
      { name: "to", in: "query", schema: { type: "string", format: "date-time" } }
    ],
    responses: {
      "200": { description: "CSV statement download" }
    }
  }
},

"/api/v1/treasury/limits": {
  get: {
    tags: ["Treasury"],
    summary: "Get daily and monthly limits with spend totals",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Limits and spend summary retrieved" }
    }
  }
},

"/api/v1/treasury/auto-reload": {
  get: {
    tags: ["Treasury"],
    summary: "Get auto-reload settings",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Auto-reload settings retrieved" }
    }
  },
  put: {
    tags: ["Treasury"],
    summary: "Update auto-reload settings",
    security: [{ HTTPBearer: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: {
              isEnabled: { type: "boolean", example: true },
              threshold: { type: "number", example: 500 },
              reloadAmount: { type: "number", example: 2000 },
              fundingSourceId: { type: "integer", nullable: true, example: 1 }
            },
            required: ["isEnabled", "threshold", "reloadAmount"]
          }
        }
      }
    },
    responses: {
      "200": { description: "Auto-reload settings updated" }
    }
  }
},

"/api/v1/treasury/auto-sweep": {
  get: {
    tags: ["Treasury"],
    summary: "Get auto-sweep rules",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Auto-sweep rules retrieved" }
    }
  },
  post: {
    tags: ["Treasury"],
    summary: "Create auto-sweep rule",
    security: [{ HTTPBearer: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: {
              isEnabled: { type: "boolean", example: true },
              triggerAmount: { type: "number", example: 10000 },
              sweepAmount: { type: "number", example: 5000 },
              destinationType: { type: "string", enum: ["BANK", "SAVINGS"], example: "BANK" },
              destinationId: { type: "string" }
            },
            required: [
              "isEnabled",
              "triggerAmount",
              "sweepAmount",
              "destinationType"
            ]
          }
        }
      }
    },
    responses: {
      "201": { description: "Auto-sweep rule created" }
    }
  }
},

"/api/v1/treasury/auto-sweep/{id}": {
  patch: {
    tags: ["Treasury"],
    summary: "Update an auto-sweep rule",
    security: [{ HTTPBearer: [] }],
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "integer" } }
    ],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: {
              isEnabled: { type: "boolean" },
              triggerAmount: { type: "number" },
              sweepAmount: { type: "number" },
              destinationType: { type: "string", enum: ["BANK", "SAVINGS"] },
              destinationId: { type: "string", nullable: true }
            }
          }
        }
      }
    },
    responses: {
      "200": { description: "Auto-sweep rule updated" },
      "404": { description: "Rule not found" }
    }
  },
  delete: {
    tags: ["Treasury"],
    summary: "Delete an auto-sweep rule",
    security: [{ HTTPBearer: [] }],
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "integer" } }
    ],
    responses: {
      "200": { description: "Auto-sweep rule deleted" },
      "404": { description: "Rule not found" }
    }
  }
},

"/api/v1/treasury/funding-sources": {
  get: {
    tags: ["Treasury"],
    summary: "List active funding sources",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Funding sources retrieved" }
    }
  },
  post: {
    tags: ["Treasury"],
    summary: "Add a new funding source",
    security: [{ HTTPBearer: [] }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: {
              sourceType: { type: "string", enum: ["BANK", "UPI"], example: "UPI" },
              bankAccountId: { type: "integer" },
              upiId: { type: "string", example: "patron@upi" },
              displayName: { type: "string", example: "HDFC Bank Infinia Corporate" },
              isPrimary: { type: "boolean", example: true }
            },
            required: ["sourceType"]
          }
        }
      }
    },
    responses: {
      "201": { description: "Funding source added" }
    }
  }
},

"/api/v1/treasury/funding-sources/{id}/primary": {
  patch: {
    tags: ["Treasury"],
    summary: "Set a funding source as primary",
    security: [{ HTTPBearer: [] }],
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "integer" } }
    ],
    responses: {
      "200": { description: "Primary funding source updated" },
      "404": { description: "Funding source not found" }
    }
  }
},

"/api/v1/treasury/funding-sources/{id}": {
  delete: {
    tags: ["Treasury"],
    summary: "Remove a funding source",
    security: [{ HTTPBearer: [] }],
    parameters: [
      { name: "id", in: "path", required: true, schema: { type: "integer" } }
    ],
    responses: {
      "200": { description: "Funding source removed" },
      "404": { description: "Funding source not found" }
    }
  }
},

"/api/v1/treasury/rewards": {
  get: {
    tags: ["Treasury"],
    summary: "Get cashback rewards summary and recent rewards",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Rewards summary retrieved" }
    }
  }
},

"/api/v1/treasury/rewards/redeem": {
  post: {
    tags: ["Treasury"],
    summary: "Redeem all pending cashback rewards to wallet",
    security: [{ HTTPBearer: [] }],
    responses: {
      "200": { description: "Cashback rewards redeemed" },
      "400": { description: "No redeemable cashback balance" }
    }
  }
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
                  priority: { type: "string", enum: ["High / Urgent", "Medium", "Low"], default: "Medium" },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Created ticket." }, "401": { description: "Unauthorized" }, "422": { description: "Validation error." } },
      },
    },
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
        responses: {
          "201": { description: "Bank account linked." },
          "401": { description: "Unauthorized" },
          "422": { description: "Validation Error" },
        },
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
    "/api/v1/settings": {
      get: {
        tags: ["settings"],
        summary: "Get Settings page summary (masked API key, mandates, linked bank accounts)",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Settings returned." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/settings/api-keys/rotate": {
      post: {
        tags: ["settings"],
        summary: "Rotate API key (plaintext secret returned ONCE)",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "New API key created." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/settings/mandates": {
      get: {
        tags: ["settings"],
        summary: "List autopay mandates",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Mandates returned." }, "401": { description: "Unauthorized" } },
      },
      post: {
        tags: ["settings"],
        summary: "Create an autopay mandate",
        security: [{ HTTPBearer: [] }],
        responses: { "201": { description: "Mandate created." }, "401": { description: "Unauthorized" }, "422": { description: "Validation error." } },
      },
    },
    "/api/v1/settings/mandates/{id}": {
      patch: {
        tags: ["settings"],
        summary: "Update mandate status or limit",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Mandate updated." }, "401": { description: "Unauthorized" }, "403": { description: "Forbidden" }, "404": { description: "Not found" } },
      },
    },
    "/api/v1/compliance/alerts": {
      get: {
        tags: ["compliance"],
        summary: "List notifications & security alerts with filtering",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Alerts returned." }, "401": { description: "Unauthorized" } },
      },
      delete: {
        tags: ["compliance"],
        summary: "Delete selected alerts owned by user",
        security: [{ HTTPBearer: [] }],
        responses: { "204": { description: "Alerts deleted." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/compliance/alerts/read": {
      patch: {
        tags: ["compliance"],
        summary: "Mark selected alerts as read",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Alerts marked read." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/compliance/preferences": {
      get: {
        tags: ["compliance"],
        summary: "Get focus mode & dispatch channels",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Preferences returned." }, "401": { description: "Unauthorized" } },
      },
      patch: {
        tags: ["compliance"],
        summary: "Toggle executive focus mode",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "Preferences updated." }, "401": { description: "Unauthorized" } },
      },
    },
    "/api/v1/compliance/channels/{id}": {
      patch: {
        tags: ["compliance"],
        summary: "Toggle dispatch channel ON/OFF",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Channel toggled." }, "401": { description: "Unauthorized" }, "403": { description: "Forbidden" }, "404": { description: "Not found" } },
      },
    },
    "/api/v1/compliance/history": {
      get: {
        tags: ["compliance"],
        summary: "Get recent compliance/security audit history",
        security: [{ HTTPBearer: [] }],
        responses: { "200": { description: "History returned." }, "401": { description: "Unauthorized" } },
    "/api/v1/cards": {
      get: {
        tags: ["cards"],
        summary: "List sovereign credit and metal cards with filtering & pagination",
        parameters: [
          { name: "issuer", in: "query", schema: { type: "string" } },
          { name: "material", in: "query", schema: { type: "string" } },
          { name: "reward_type", in: "query", schema: { type: "string" } },
          { name: "max_annual_fee", in: "query", schema: { type: "number" } },
          { name: "min_income", in: "query", schema: { type: "number" } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "sort", in: "query", schema: { type: "string", enum: ["prestige", "fee_asc", "fee_desc"] } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
          { name: "offset", in: "query", schema: { type: "integer", default: 0 } },
        ],
        responses: {
          "200": { description: "Paginated list of active card products." },
          "422": { description: "Invalid query parameters." },
        },
      },
    },
    "/api/v1/cards/{id}": {
      get: {
        tags: ["cards"],
        summary: "Get single card product details",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Card product details returned." },
          "404": { description: "Card product not found." },
          "422": { description: "Invalid card id." },
        },
      },
    },
    "/api/v1/cards/issued": {
      get: {
        tags: ["cards"],
        summary: "List logged-in user's issued cards (masked PAN only)",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Issued cards returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/cards/pre-check": {
      post: {
        tags: ["cards"],
        summary: "Run real-time pre-approval eligibility check",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Eligibility & server-computed preapproved limit returned." },
          "401": { description: "Unauthorized" },
          "404": { description: "Card product not found." },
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
    "/api/v1/cards/applications": {
      get: {
        tags: ["cards"],
        summary: "List logged-in user's card applications",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "User applications returned." },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["cards"],
        summary: "Submit a new card application",
        security: [{ HTTPBearer: [] }],
        responses: {
          "201": { description: "Application created." },
          "401": { description: "Unauthorized" },
          "404": { description: "Card product not found." },
          "409": { description: "Active application already exists for this card." },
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
    "/api/v1/cart": {
      get: {
        tags: ["cart"],
        summary: "Get logged-in user's dynamic cart with server-computed subtotal",
        security: [{ HTTPBearer: [] }],
        responses: {
          "200": { description: "Cart items and subtotal returned." },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/v1/cart/items": {
      post: {
        tags: ["cart"],
        summary: "Add or increment an item in the logged-in user's cart",
        security: [{ HTTPBearer: [] }],
        responses: {
          "201": { description: "Cart item added/updated." },
          "401": { description: "Unauthorized" },
          "422": { description: "Validation error." },
        },
      },
    },
    "/api/v1/cart/items/{id}": {
      patch: {
        tags: ["cart"],
        summary: "Update cart item quantity",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "Cart item quantity updated." },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden" },
          "404": { description: "Cart item not found." },
          "422": { description: "Validation error." },
        },
      },
      delete: {
        tags: ["cart"],
        summary: "Remove item from cart",
        security: [{ HTTPBearer: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "204": { description: "Cart item removed." },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden" },
          "404": { description: "Cart item not found." },
          "422": { description: "Validation error." },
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
