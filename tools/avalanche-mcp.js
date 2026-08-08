const AVALANCHE_MCP_URL = "https://build.avax.network/api/mcp";

export const avalancheDocsTool = {
  name: "avalanche_docs_search",
  description:
    "Search official Avalanche Builder Hub documentation when you need accurate Avalanche technical information.",
  input_schema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "The Avalanche documentation question to search for.",
      },
    },
    required: ["query"],
  },
};

export async function searchAvalancheDocs(query) {
  const response = await fetch(AVALANCHE_MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method: "tools/call",
      params: {
        name: "docs_search",
        arguments: {
          query,
          limit: 5,
        },
      },
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Avalanche MCP request failed with status ${response.status}`,
    );
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(
      `Avalanche MCP error: ${data.error.message || "Unknown error"}`,
    );
  }

  return data.result;
}