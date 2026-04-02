import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });

async function listModels() {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    if (data.models) {
      console.log(`FIRST MODEL: ${data.models[0].name.replace("models/", "")}`);
      console.log(`SECOND MODEL: ${data.models[1].name.replace("models/", "")}`);
      console.log(`THIRD MODEL: ${data.models[2].name.replace("models/", "")}`);
      console.log(`FOURTH MODEL: ${data.models[3].name.replace("models/", "")}`);
    } else {
      console.log("NO MODELS");
    }
  } catch (error) {}
}

listModels();
