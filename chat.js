import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { runAgent } from "./agent.js";

async function main() {
  const rl = readline.createInterface({ input, output });
  const messages = [];

  console.log("\nQuantum Intelligence Core");
  console.log("MNADA Commerce Agent");
  console.log("--------------------------------");
  console.log("Web Search + Avalanche MCP enabled");
  console.log("Type 'exit' to quit\n");

  while (true) {
    const userInput = await rl.question("You: ");

    if (userInput.trim().toLowerCase() === "exit") {
      break;
    }

    messages.push({
      role: "user",
      content: userInput,
    });

    try {
      const reply = await runAgent(messages);

      console.log(`\nMNADA: ${reply}\n`);

      messages.push({
        role: "assistant",
        content: reply,
      });
    } catch (error) {
      console.error("\nAgent error:", error.message, "\n");
    }
  }

  rl.close();
}

main().catch((error) => {
  console.error("Fatal error:", error.message);
  process.exit(1);
});