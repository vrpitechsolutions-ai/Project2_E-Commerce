const PREFIX = "/api/v1/clearing-port";

const security = [
  {
    clearingPortBearer: []
  }
];

export const clearingPortSecurityScheme = {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT"
};

function json(example: unknown) {
  return {
    "application/json": {
      schema: {
        type: "object"
      },
      example
    }
  };
}

function error(description: string) {
  return {
    description,
    content: json({
      success: false,
      message: description
    })
  };
}

function response(
  description: string,
  example: unknown
) {
  return {
    description,
    content: json({
      success: true,
      data: example
    })
  };
}

function operation(
  summary: string,
  responses: Record<string, unknown>,
  extra: Record<string, unknown> = {}
) {
  return {
    tags: ["Sovereign Clearing Port"],

    summary,

    security,

    ...extra,

    responses: {
      ...responses,

      "400": error("Invalid request"),

      "401": error("Authentication required"),

      "403": error("Account not active"),

      "404": error("Resource not found"),

      "409": error("Request conflict"),

      "422": error("Invalid QR or amount"),

      "429": error("Too many requests"),

      "503": error(
        "Payment provider unavailable"
      )
    }
  };
}

const amount = {
  type: "string",
  pattern: "^[0-9]{1,19}$",
  example: "12500",
  description: "Amount in whole paise"
};

const paymentProperties = {
  scanId: {
    type: "integer",
    minimum: 1,
    example: 1
  },

  accountId: {
    type: "integer",
    minimum: 1,
    example: 1
  },

  amountPaise: amount
};

function requestBody(
  properties: Record<string, unknown>,
  required: string[],
  example: unknown
) {
  return {
    required: true,

    content: {
      "application/json": {
        schema: {
          type: "object",
          properties,
          required
        },

        example
      }
    }
  };
}

const idParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: {
    type: "integer",
    minimum: 1
  },
  example: 1
};

const pagination = [
  {
    name: "page",
    in: "query",
    schema: {
      type: "integer",
      minimum: 1,
      default: 1
    }
  },

  {
    name: "limit",
    in: "query",
    schema: {
      type: "integer",
      minimum: 1,
      maximum: 100,
      default: 20
    }
  }
];

const scanExample = {
  scanId: 1,
  merchantName: "Clearing Port Sandbox Merchant",
  vpa: "sandbox-clearing@invalid",
  amountPaise: "12500",
  currency: "INR",
  verificationStatus: "LOCAL_REGISTRY_MATCH",
  providerVerified: false,
  paymentStatus: "NOT_INITIATED"
};

const paymentExample = {
  transactionId: 1,
  reference: "CP-SBX-EXAMPLE",
  scanId: 1,
  accountId: 1,
  amountPaise: "12500",
  currency: "INR",
  status: "pending",
  mode: "SANDBOX",
  fundsMoved: false,
  externalTransferInitiated: false
};

export const clearingPortPaths = {

  [`${PREFIX}/overview`]: {
    get: operation(
      "Get Clearing Port overview",
      {
        "200": response(
          "Overview retrieved",
          {
            identity: {
              financialUserId: 1,
              fullName: "Test user",
              vpa: null
            },

            currency: "INR",

            availableWalletBalancePaise: "0",

            settlementSources: [],

            recentScans: [],

            gateway: {
              upiRailStatus: "UNKNOWN"
            },

            paymentMode: "DISABLED"
          }
        )
      }
    )
  },

  [`${PREFIX}/scan`]: {
    post: operation(
      "Scan and validate a UPI QR code",
      {
        "201": response(
          "QR scan recorded",
          scanExample
        )
      },
      {
        requestBody: requestBody(
          {
            qrPayload: {
              type: "string",
              maxLength: 2048
            }
          },
          ["qrPayload"],
          {
            qrPayload:
              "upi://pay?pa=sandbox-clearing@invalid&pn=Test%20Merchant&am=125.00&cu=INR"
          }
        )
      }
    )
  },

  [`${PREFIX}/scans/recent`]: {
    get: operation(
      "Get recent scanned merchants",
      {
        "200": response(
          "Recent scans",
          {
            items: [scanExample],
            page: 1,
            limit: 4,
            total: 1
          }
        )
      }
    )
  },

  [`${PREFIX}/scans`]: {
    get: operation(
      "Get complete QR scan history",
      {
        "200": response(
          "Scan history",
          {
            items: [scanExample],
            page: 1,
            limit: 20,
            total: 1
          }
        )
      },
      {
        parameters: pagination
      }
    )
  },

  [`${PREFIX}/scans/{id}`]: {
    get: operation(
      "Get individual QR scan details",
      {
        "200": response(
          "QR scan details",
          scanExample
        )
      },
      {
        parameters: [idParameter]
      }
    )
  },

  [`${PREFIX}/my-qr`]: {
    get: operation(
      "Generate personal Sovereign QR",
      {
        "200": response(
          "Personal QR",
          {
            name: "Test user",

            vpa: "cp-test-1@invalid",

            payload:
              "upi://pay?pa=cp-test-1%40invalid&cu=INR",

            qrDataUrl:
              "data:image/png;base64,...",

            verificationStatus:
              "SANDBOX_ONLY"
          }
        )
      }
    )
  },

  [`${PREFIX}/my-qr/download`]: {
    get: operation(
      "Download personal QR in PDF or SVG",
      {
        "200": {
          description: "QR code attachment",

          content: {
            "image/svg+xml": {
              schema: {
                type: "string",
                format: "binary"
              }
            },

            "application/pdf": {
              schema: {
                type: "string",
                format: "binary"
              }
            }
          }
        }
      },
      {
        parameters: [
          {
            name: "format",
            in: "query",
            required: true,
            schema: {
              type: "string",
              enum: ["svg", "pdf"]
            }
          }
        ]
      }
    )
  },

  [`${PREFIX}/settlement-sources`]: {
    get: operation(
      "Get available settlement wallets",
      {
        "200": response(
          "Settlement sources",
          [
            {
              id: 1,
              name: "Clearing Port sandbox wallet",
              balance_paise: "1000000",
              hold_paise: "0",
              available_paise: "1000000",
              status: "active"
            }
          ]
        )
      }
    )
  },

  [`${PREFIX}/gateway/status`]: {
    get: operation(
      "Get recorded gateway health status",
      {
        "200": response(
          "Gateway status",
          {
            upiRailStatus: "UNKNOWN",
            livePaymentsConfigured: false,
            gateways: []
          }
        )
      }
    )
  },

  [`${PREFIX}/search`]: {
    get: operation(
      "Search local merchants",
      {
        "200": response(
          "Merchant search results",
          {
            items: [],
            scope: "LOCAL_MERCHANT_REGISTRY"
          }
        )
      },
      {
        parameters: [
          {
            name: "q",
            in: "query",
            required: true,
            schema: {
              type: "string",
              minLength: 2,
              maxLength: 100
            }
          }
        ]
      }
    )
  },

  [`${PREFIX}/payments/preview`]: {
    post: operation(
      "Preview payment",
      {
        "200": response(
          "Payment preview",
          {
            scanId: 1,
            accountId: 1,
            amountPaise: "12500",
            feePaise: "0",
            canInitiate: true,
            issues: [],
            mode: "SANDBOX"
          }
        )
      },
      {
        requestBody: requestBody(
          paymentProperties,
          [
            "scanId",
            "accountId",
            "amountPaise"
          ],
          {
            scanId: 1,
            accountId: 1,
            amountPaise: "12500"
          }
        )
      }
    )
  },

  [`${PREFIX}/payments/initiate`]: {
    post: operation(
      "Initiate sandbox payment request",
      {
        "202": response(
          "Payment request created",
          {
            payment: paymentExample,
            replayed: false
          }
        ),

        "200": response(
          "Existing idempotent payment",
          {
            payment: paymentExample,
            replayed: true
          }
        )
      },
      {
        parameters: [
          {
            name: "Idempotency-Key",
            in: "header",
            required: true,
            schema: {
              type: "string",
              minLength: 8,
              maxLength: 100
            },
            example: "cp-payment-0001"
          }
        ],

        requestBody: requestBody(
          {
            ...paymentProperties,

            confirm: {
              type: "boolean",
              enum: [true]
            }
          },
          [
            "scanId",
            "accountId",
            "amountPaise",
            "confirm"
          ],
          {
            scanId: 1,
            accountId: 1,
            amountPaise: "12500",
            confirm: true
          }
        )
      }
    )
  },

  [`${PREFIX}/payments/history`]: {
    get: operation(
      "Get Clearing Port payment history",
      {
        "200": response(
          "Payment history",
          {
            items: [paymentExample],
            page: 1,
            limit: 20,
            total: 1
          }
        )
      },
      {
        parameters: pagination
      }
    )
  },

  [`${PREFIX}/payments/{id}/status`]: {
    get: operation(
      "Get payment status",
      {
        "200": response(
          "Payment status",
          paymentExample
        )
      },
      {
        parameters: [idParameter]
      }
    )
  }
};