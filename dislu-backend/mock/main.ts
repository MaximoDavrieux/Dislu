import create_ai_models from "./ai_models/create_ai_models.js";
import inititate_base_data from "./base_data.js";

async function main(): Promise<void> {
  await inititate_base_data();
  await create_ai_models();
}

await main();
