import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import cron from "node-cron";
import { downloadLatestSDKKey } from "./facetecDownloader"; // função que simula o download da nova chave

dotenv.config();

const envPath = path.resolve(".env");

function parseEnv(): Record<string, string> {
  return Object.fromEntries(
    fs.readFileSync(envPath, "utf-8")
      .split("\n")
      .filter(Boolean)
      .map(line => {
        const [k, ...v] = line.split("=");
        return [k, v.join("=").trim().replace(/^"|"$/g, "")];
      })
  );
}

function updateEnvVariable(key: string, value: string) {
  const env = parseEnv();
  env[key] = value;

  const newContent = Object.entries(env)
    .map(([k, v]) => `${k}="${v}"`)
    .join("\n");

  fs.writeFileSync(envPath, newContent);
}

export async function checkAndUpdateSdkKey() {
  const env = parseEnv();
  const lastUpdated = env.SDK_KEY_LAST_UPDATED;
  const now = new Date();

  const last = lastUpdated ? new Date(lastUpdated) : new Date(0);
  const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));

  if (false) {
    console.log("⏳ Atualizando SDK_PRODUCTION_KEY...");

    const newKey = await downloadLatestSDKKey();

    updateEnvVariable("SDK_PRODUCTION_KEY", newKey);
    updateEnvVariable("SDK_KEY_LAST_UPDATED", now.toISOString().split("T")[0]);

    console.log("✅ SDK_PRODUCTION_KEY atualizado com sucesso.");
  } else {
    console.log("📅 Ainda não é hora de atualizar o SDK_PRODUCTION_KEY.");
  }
}

// Agenda execução diária às 3h da manhã
cron.schedule("0 3 * * *", async () => {
  await checkAndUpdateSdkKey();
});
