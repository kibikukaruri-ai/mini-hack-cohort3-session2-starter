export const complianceCheckTool = {
  name: "compliance_check",
  description:
    "Perform a sandbox compliance readiness check for an MNADA transaction. This does not perform real KYC, AML, sanctions, or regulatory screening.",

  input_schema: {
    type: "object",
    properties: {
      transactionType: {
        type: "string",
        description:
          "Type of transaction, for example DOMESTIC_PAYMENT, ESCROW, or CROSS_BORDER_SETTLEMENT.",
      },
      customerVerified: {
        type: "boolean",
        description:
          "Whether the customer has completed the required identity verification.",
      },
      beneficiaryVerified: {
        type: "boolean",
        description:
          "Whether the beneficiary or supplier has been verified.",
      },
      purposeProvided: {
        type: "boolean",
        description:
          "Whether a clear commercial purpose for the transaction has been provided.",
      },
      amount: {
        type: "number",
        description: "Transaction amount.",
      },
      highRiskFlag: {
        type: "boolean",
        description:
          "Sandbox flag indicating whether the transaction requires enhanced review.",
      },
    },
    required: [
      "transactionType",
      "customerVerified",
      "beneficiaryVerified",
      "purposeProvided",
      "amount",
    ],
  },
};

export async function runComplianceCheck(input) {
  const reasons = [];

  if (!input.customerVerified) {
    reasons.push("Customer verification is incomplete.");
  }

  if (!input.beneficiaryVerified) {
    reasons.push("Beneficiary verification is incomplete.");
  }

  if (!input.purposeProvided) {
    reasons.push("Transaction purpose is missing.");
  }

  if (!input.amount || input.amount <= 0) {
    reasons.push("Transaction amount is invalid.");
  }

  if (input.highRiskFlag === true) {
    return {
      service: "MNADA Compliance Engine",
      environment: "sandbox",
      status: "REVIEW_REQUIRED",
      reasons: [
        ...reasons,
        "Transaction has been flagged for enhanced review.",
      ],
      realScreeningPerformed: false,
      disclaimer:
        "Sandbox compliance logic only. No real sanctions, AML, KYC, PEP, adverse-media, or regulatory screening has been performed.",
    };
  }

  if (reasons.length > 0) {
    return {
      service: "MNADA Compliance Engine",
      environment: "sandbox",
      status: "PENDING",
      reasons,
      realScreeningPerformed: false,
      disclaimer:
        "Sandbox compliance logic only. No real sanctions, AML, KYC, PEP, adverse-media, or regulatory screening has been performed.",
    };
  }

  return {
    service: "MNADA Compliance Engine",
    environment: "sandbox",
    status: "READY_FOR_SCREENING",
    reasons: [],
    realScreeningPerformed: false,
    nextStep:
      "Run production KYC/KYB, sanctions, PEP, adverse-media and transaction-monitoring checks through approved compliance providers.",
    disclaimer:
      "This result means the transaction has enough information to proceed to real compliance screening. It is not regulatory approval.",
  };
}