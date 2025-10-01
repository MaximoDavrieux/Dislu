import create_ai_models from "./ai_models/create_ai_models.js";

async function main(): Promise<void> {
  await create_ai_models();
}

await main();
