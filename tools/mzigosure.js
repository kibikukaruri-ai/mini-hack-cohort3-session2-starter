export const mzigoSureTool = {
  name: "create_delivery_intent",
  description:
    "Create a simulated MzigoSure delivery request for a MNADA order. This does not dispatch a real vehicle.",
  input_schema: {
    type: "object",
    properties: {
      pickup: {
        type: "string",
        description: "Where the goods will be collected.",
      },
      destination: {
        type: "string",
        description: "Where the goods should be delivered.",
      },
      goods: {
        type: "string",
        description: "Description of the goods being transported.",
      },
      quantity: {
        type: "number",
        description: "Quantity of goods.",
      },
    },
    required: ["pickup", "destination", "goods"],
  },
};

export async function createDeliveryIntent({
  pickup,
  destination,
  goods,
  quantity = 1,
}) {
  const deliveryId =
    "MZIGO-" + Date.now().toString(36).toUpperCase();

  return {
    deliveryId,
    pickup,
    destination,
    goods,
    quantity,
    status: "SIMULATED_DELIVERY_INTENT",
    vehicleDispatched: false,
    message:
      "MzigoSure delivery intent created for testing. No real vehicle has been dispatched.",
  };
}