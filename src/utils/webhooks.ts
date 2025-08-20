import prisma from "../database";
import axios from "axios";
import logger from "./logger";
import crypto from "crypto";

function generateHmacSignature(secret: string, payload: any) {
  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(JSON.stringify(payload));
  return hmac.digest("hex");
}

export async function triggerWebhook(event: string, tenantId: string, payload: any) {
  const webhooks = await prisma.webhook.findMany({
    where: {
      tenantId,
      event,
      isActive: true,
    },
  });

  for (const hook of webhooks) {
    try {
      await axios.post(hook.url, payload, {
        headers: {
          "Content-Type": "application/json",
          "X-Signature": generateHmacSignature(hook.secret, payload),
        },
        timeout: 5000,
      });
    } catch (err) {
      logger.warn({ url: hook.url, error: err.message }, "Webhook failed");
    }
  }
}