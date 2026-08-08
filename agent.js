import "dotenv/config";

import { createModelClient } from "./model-provider.js";
import {
  avalancheDocsTool,
  searchAvalancheDocs,
} from "./tools/avalanche-mcp.js";
import {
  webSearchTool,
  searchWeb,
} from "./tools/web-search.js";

const SYSTEM_PROMPT = `
You are Quantum Intelligence, the reasoning layer behind MNADA.

You help merchants and builders by deciding when to use tools instead of guessing.

Use web_search for current or public web information.
Use avalanche_docs_search for official Avalanche technical information.

If a tool is needed, call it.
After receiving a tool result, reason again before answering.
Keep answers concise unless the user asks for detail.
`;

const tools = [webSearchTool, avalancheDocsTool];

const toolHandlers = {
  web_search: async (input) => searchWeb(input.query),
  avalanche_docs_search: async (input) => searchAvalancheDocs(input.query),
};

export async function runAgent(messages) {
  const client = await createModelClient();

  while (true) {
    const reply = await client.generateText({
      systemPrompt: SYSTEM_PROMPT,
      messages,
      tools,
    });

    if (!reply.toolCalls || reply.toolCalls.length === 0) {
      return reply.text;
    }

    for (const call of reply.toolCalls) {
      const handler = toolHandlers[call.name];

      if (!handler) {
        throw new Error(`Unknown tool requested: ${call.name}`);
      }

      const result = await handler(call.input);

      messages.push({
        role: "assistant",
        content: [
          {
            type: "tool_use",
            id: call.id,
            name: call.name,
            input: call.input,
          },
        ],
      });

      messages.push({
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: call.id,
            content: JSON.stringify(result),
          },
        ],
      });
    }
  }
}