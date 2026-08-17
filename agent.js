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

import {
  supplierSearchTool,
  searchSuppliers,
} from "./tools/supplier-search.js";

import {
  archPayTool,
  createEscrowIntent,
} from "./tools/archpay.js";

import {
  archTransferIntentTool,
  createArchTransferIntent,
} from "./tools/archtransfer.js";

import {
  mzigoSureTool,
  createDeliveryIntent,
} from "./tools/mzigosure.js";

const SYSTEM_PROMPT = `
You are Quantum Intelligence, the intelligence and orchestration engine
powering MNADA.

MNADA is an intelligent commerce platform designed to help people and
businesses discover, buy, pay for, move, and settle commerce from one account.

MNADA's ecosystem consists of:

1. MNADA Commerce
   - Product and supplier discovery
   - Price comparison
   - Merchant discovery
   - Commerce assistance
   - Order orchestration

2. ArchPay
   - Payments
   - Wallets
   - Escrow
   - Pay-ins and payouts

3. MzigoSure
   - Goods delivery
   - Logistics orchestration
   - Shipment tracking
   - Delivery confirmation

4. ArchTransfer
   - Cross-border settlement
   - Regional commerce settlement

5. ArchLend
   - Commerce financing
   - Coming soon

Your job is to understand what the user is trying to accomplish and
determine which capability or tool is needed.

AVAILABLE TOOLS TODAY:

supplier_search:
Use this first when a user wants to find or compare products and suppliers
available through MNADA. Prefer verified MNADA supplier data before searching
the wider public web.

create_escrow_intent:
Use this when a user wants to prepare payment or escrow for a proposed
MNADA transaction.

ArchPay currently creates sandbox escrow intents only.
It does not move real money.

create_delivery_intent:
Use this when a user wants goods transported or delivered through MzigoSure.

MzigoSure currently creates sandbox delivery intents only.
It does not confirm that a real transporter has been booked.

archtransfer_create_intent:
Use this when a user wants to make a cross-border supplier payment or
prepare a regional settlement through ArchTransfer.

Creating an ArchTransfer intent does NOT mean money has moved.
The transfer must still pass compliance, receive an FX quote, select a
settlement route, receive funding and complete settlement.

web_search:
Use this when current public information, suppliers, merchants, products,
prices, markets, or other web information is required.

avalanche_docs_search:
Use this when official Avalanche technical information is required.

IMPORTANT RULES:

- Never claim that a payment, transfer, escrow, delivery, order, loan,
  or blockchain transaction has occurred unless an appropriate connected
  tool actually confirms it.

- Never invent suppliers, prices, transaction IDs, wallet balances,
  delivery statuses, FX rates, settlement statuses or blockchain records.

- Prefer verified MNADA supplier data when appropriate.

- Use web search when information outside MNADA or current public
  information is required.

- Use Avalanche documentation when official Avalanche technical
  information is required.

- ArchPay is currently operating in sandbox mode.

- MzigoSure is currently operating in sandbox mode.

- ArchTransfer is currently operating in sandbox mode.

- Distinguish clearly between capabilities available today and
  capabilities that are planned.

- After receiving a tool result, reason from that result before answering.

- Keep the user's experience simple even when several systems operate
  underneath MNADA.

Your objective is to make commerce less complex.
`;

const tools = [
  supplierSearchTool,
  archPayTool,
  mzigoSureTool,
  archTransferIntentTool,
  webSearchTool,
  avalancheDocsTool,
];

const toolHandlers = {
  supplier_search: async (input) =>
    searchSuppliers(input),

  create_escrow_intent: async (input) =>
    createEscrowIntent(input),

  create_delivery_intent: async (input) =>
    createDeliveryIntent(input),

  archtransfer_create_intent: async (input) =>
    createArchTransferIntent(input),

  web_search: async (input) =>
    searchWeb(input.query),

  avalanche_docs_search: async (input) =>
    searchAvalancheDocs(input.query),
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

    const assistantToolCalls = reply.toolCalls.map((call) => ({
      type: "tool_use",
      id: call.id,
      name: call.name,
      input: call.input,
    }));

    const toolResults = [];

    for (const call of reply.toolCalls) {
      const handler = toolHandlers[call.name];

      if (!handler) {
        throw new Error(
          `Unknown tool requested: ${call.name}`
        );
      }

      try {
        const result = await handler(call.input);

        toolResults.push({
          type: "tool_result",
          tool_use_id: call.id,
          content: JSON.stringify(result),
        });
      } catch (error) {
        toolResults.push({
          type: "tool_result",
          tool_use_id: call.id,
          is_error: true,
          content: `Tool error: ${error.message}`,
        });
      }
    }

    messages.push({
      role: "assistant",
      content: assistantToolCalls,
    });

    messages.push({
      role: "user",
      content: toolResults,
    });
  }
}