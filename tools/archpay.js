export const archPayTool = {
  name: "create_escrow_intent",
  description:
    "Create a simulated ArchPay escrow intent for a proposed MNADA transaction. This does not move real money.",
  input_schema: {
    type: "object",
    properties: {
      buyer: {
        type: "string",
        description: "Buyer or merchant name.",
      },
      supplier: {
        type: "string",
        description: "Supplier name.",
      },
      amountKES: {
        type: "number",
        description: "Total amount in Kenyan shillings.",
      },
      description: {
        type: "string",
        description: "What the payment is for.",
      },
    },
    required: ["supplier", "amountKES", "description"],
  },
};

export async function createEscrowIntent({
  buyer = "MNADA Merchant",
  supplier,
  amountKES,
  description,
}) {
  const escrowId = "ARCHPAY-" + Date.now().toString(36).toUpperCase();

  return {
    escrowId,
    buyer,
    supplier,
    amountKES,
    description,
    status: "SIMULATED_ESCROW_INTENT",
    fundsMoved: false,
    message:
      "ArchPay escrow intent created for testing. No real funds have moved.",
  };
}