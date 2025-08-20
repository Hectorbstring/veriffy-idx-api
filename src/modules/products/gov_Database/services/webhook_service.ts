import axios from "axios";
import { PrismaClient } from "@prisma/client"; 
import { Logger } from "pino"; 
import prismaClient from "../../../../database";
import logger from '../../../../utils/logger';
export async function sendWebhook(verificationId: string, product: string, data: any) {
  try {
    const verification = await prismaClient.verification.findUnique({
      where: { verificationId: verificationId },
      select: {
        webhookUrl: true,
      },
    });

    if (!verification?.webhookUrl) {
      logger.warn(`Webhook URL not found for verification ${verificationId}`);
      return;
    }

    await axios.post(verification.webhookUrl, {
      verificationId,
      product,
      status: "completed",
      data,
    });

    logger.info(`Webhook sent ${verification.webhookUrl} (verification ${verificationId})`);
  } catch (error) {
    logger.error("Error sending webhook", error);
  }
}