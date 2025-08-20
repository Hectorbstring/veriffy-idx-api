// nuibWatcher.ts
import axios from "axios";
import { NuibService } from "./govDatabase.service";
import cron from "node-cron";
import prisma from "../../../database";
import logger from "../../../utils/logger";

const nuibService = new NuibService();



// cron.schedule("0 3 * * *", async () => {
//   console.log("Starting NUIB checking...");
//   await checkPendingNuibs();
// });

export async function checkPendingNuibs() {
  const pending = await nuibService.getPendingRequests(); // com include: { verification: { include: { workflow: true } } }
  const results = [];

  for (const request of pending) {
    try {
      const res = await axios.get(
        `https://bmapi-qas.bancomoc.mz/nuib/get-response?MessageID=${request.msgId}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.BMAPI_TOKEN}`,
          },
        }
      );

      const body = res.data;

      if (body.erro_erro?.length === 0 && body.erro_nuib) {
        await nuibService.markAsDone(request.id, body.erro_nuib);
        logger.info(`Available NUIB for verification ${request.verificationId}: ${body.erro_nuib}`);
        
        const tenantId = request.verification?.workflow?.tenantId;

        if (!tenantId) {
          logger.warn(`No tenantId found for verification ${request.verificationId}`);
          continue;
        }

        const webhooks = await prisma.webhook.findMany({
          where: {
            tenantId,
            event: "nuib.completed",
            isActive: true,
          },
        });

        const webhookResults = [];

        for (const hook of webhooks) {
          try {
            await axios.post(hook.url, {
              verificationId: request.verificationId,
              nuib: body.erro_nuib,
              tenantId,
              msgId: request.msgId,
              event: "nuib.completed",
            });
            logger.info(`Webhook sent to ${hook.url}`);
            webhookResults.push({ url: hook.url, status: "sent" });
          } catch (err: any) {
            logger.error(`Failed to send webhook to ${hook.url}: ${err.message}`);
            webhookResults.push({ url: hook.url, status: "error", message: err.message });
          }
        }

        results.push({
          verificationId: request.verificationId,
          nuib: body.erro_nuib,
          status: "done",
          webhooks: webhookResults,
        });
      } else {
        logger.info(`Still unavailable: ${request.verificationId}`);
        results.push({
          verificationId: request.verificationId,
          status: "pending",
          msgId: request.msgId,
          requestedAt: request.requestedAt
        });
      }
    } catch (error: any) {
      logger.error(`Erro checking NUIB ${request.msgId}`, error.message);
      await nuibService.markAsError(request.id, ["network_error"]);

      results.push({
        verificationId: request.verificationId,
        status: "error",
        message: error.message,
      });
    }
  }

  return results;
}


