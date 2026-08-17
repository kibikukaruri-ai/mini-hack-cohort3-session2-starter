import { randomUUID } from "node:crypto";

export const archTransferIntentTool = {
  name: "archtransfer_create_intent",

  description:
    "Create a sandbox ArchTransfer cross-border settlement intent for a MNADA trade. This prepares a transfer for compliance, FX quoting and routing. It does not move money.",

  input_schema: {
    type: "object",

    properties: {
      amount: {
        type: "number",
        description: "Amount being sent.",
      },

      sourceCurrency: {
        type: "string",
        description: "Currency being sent, for example KES.",
      },

      destinationCurrency: {
        type: "string",
        description: "Currency the beneficiary should receive.",
      },

      destinationCountry: {
        type: "string",
        description: "Country where the beneficiary will receive funds.",
      },

      beneficiaryName: {
        type: "string",
        description: "Name of the supplier or beneficiary.",
      },

      purpose: {
        type: "string",
        description:
          "Commercial reason for the transfer, such as supplier payment.",
      },

      orderReference: {
        type: "string",
        description: "Optional MNADA order or purchase-order reference.",
      },
    },

    required: [
      "amount",
      "sourceCurrency",
      "destinationCurrency",
      "destinationCountry",
      "beneficiaryName",
      "purpose",
    ],
  },
};

export async function createArchTransferIntent(input) {
  if (!input.amount || input.amount <= 0) {
    throw new Error("Transfer amount must be greater than zero.");
  }

  const transferId = `AT-${randomUUID()}`;

  const intent = {
    transferId,

    service: "ArchTransfer",

    environment: "sandbox",

    type: "CROSS_BORDER_SETTLEMENT",

    amount: input.amount,

    sourceCurrency: input.sourceCurrency.toUpperCase(),

    destinationCurrency:
      input.destinationCurrency.toUpperCase(),

    destinationCountry: input.destinationCountry,

    beneficiary: {
      name: input.beneficiaryName,
    },

    purpose: input.purpose,

    orderReference:
      input.orderReference || null,

    status: "AWAITING_COMPLIANCE",

    compliance: {
      status: "PENDING",
    },

    fxQuote: {
      status: "PENDING",
    },

    routing: {
      status: "PENDING",
    },

    settlement: {
      status: "NOT_STARTED",
    },

    blockchainProof: {
      status: "NOT_RECORDED",
    },

    createdAt: new Date().toISOString(),

    disclaimer:
      "Sandbox transfer intent only. No funds have been moved.",
  };

  return intent;
}