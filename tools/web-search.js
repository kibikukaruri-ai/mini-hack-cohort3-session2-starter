import "dotenv/config";
import { tavily } from "@tavily/core";

const client = tavily({
  apiKey: process.env.TAVILY_API_KEY,
});

export const webSearchTool = {
  name: "web_search",
  description:
    "Search the public web for current information, companies, products, markets, and other up-to-date information.",
  input_schema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "The web search query.",
      },
    },
    required: ["query"],
  },
};

export async function searchWeb(query) {
  const result = await client.search(query, {
    maxResults: 5,
  });

  return result.results;
}