const suppliers = [
  {
    name: "Nairobi Building Supplies",
    product: "Cement 50kg",
    location: "Nairobi",
    priceKES: 720,
    verified: true,
  },
  {
    name: "Nakuru Cement Depot",
    product: "Cement 50kg",
    location: "Nakuru",
    priceKES: 690,
    verified: true,
  },
  {
    name: "Rift Valley Hardware",
    product: "Cement 50kg",
    location: "Nakuru",
    priceKES: 705,
    verified: true,
  },
];

export const supplierSearchTool = {
  name: "supplier_search",
  description:
    "Search MNADA's verified supplier data for products, prices and locations.",
  input_schema: {
    type: "object",
    properties: {
      product: {
        type: "string",
        description: "Product the merchant wants to source.",
      },
      location: {
        type: "string",
        description: "Preferred supplier or delivery location.",
      },
    },
    required: ["product"],
  },
};

export async function searchSuppliers({ product, location }) {
  const productQuery = product.toLowerCase();

  let matches = suppliers.filter(
    (supplier) =>
      supplier.verified &&
      supplier.product.toLowerCase().includes(productQuery)
  );

  if (location) {
    const locationQuery = location.toLowerCase();

    const localMatches = matches.filter((supplier) =>
      supplier.location.toLowerCase().includes(locationQuery)
    );

    if (localMatches.length > 0) {
      matches = localMatches;
    }
  }

  return matches.sort((a, b) => a.priceKES - b.priceKES);
}