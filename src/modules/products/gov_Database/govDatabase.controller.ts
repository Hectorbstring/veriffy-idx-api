import { FastifyRequest, FastifyReply } from "fastify";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { NuibService } from "./govDatabase.service";
import  {NuitService}  from "./govDatabase.service";
import prismaClient from "../../../database";
import logger from "../../../utils/logger";

export class GovernmentDatabaseController {
  private nuibService = new NuibService();
  private nuitService=new NuitService();

  async checkNUIB(request: FastifyRequest, reply: FastifyReply, isAuthenticated: any) {
  const payload = request.body as any;
  const verificationId = (request.params as any).verificationId;
  const msgId = payload.msg_id 

  try {
    const { webhookUrl, ...rest } = payload;
const finalPayload = { ...rest};

    // 1. Solicitação ao BMAPI
    const response = await axios.post(
      "https://bmapi-qas.bancomoc.mz/nuib/request-singular",
      finalPayload,
      {
        headers: {
          Authorization: `Bearer ${process.env.BMAPI_TOKEN}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );
    // 2. Salvar pedido NUIB no banco
    await this.nuibService.saveNuibRequest({
      verificationId,
      msgId,
      status: "pending",
      // tenantId: isAuthenticated.tenantId, // pega do token, se disponível
    });
    logger.info(isAuthenticated);
    // 3. Criar webhook(s) para nuib.completed com a(s) url(s) do body
    if (webhookUrl) {
      const urls = Array.isArray(webhookUrl) ? webhookUrl : [webhookUrl];
      if (!isAuthenticated.data?.user?.tenantId) {
  throw new Error("tenantId is missing in authentication context");
}

      for (const url of urls) {
        await prismaClient.webhook.create({
          data: {
            tenantId: isAuthenticated.data?.user?.tenantId,
            event: "nuib.completed",
            url,
            isActive: true,
            secret: "", // ou gere um secret para HMAC
          },
        });
      }
    }
    return reply.status(200).send(response.data);
  } catch (err: any) {
    console.error(err.response?.data || err.message);

    await this.nuibService.saveNuibRequest({
      verificationId,
      msgId,
      status: "error",
      errorCodes: [err.response?.data?.error?.code || "unknown"],
    });

    return reply
      .status(err.response?.status || 500)
      .send({ error: err.response?.data || err.message });
  }
}


  async checkNUIT(request: FastifyRequest, reply: FastifyReply, isAuthenticated: any) {
    const { verificationId } = request.params as { verificationId: string };
    const payload = request.body as { idNumber: string; idType: string, taxpayerName: string };

    try {
      const result = await this.nuitService.checkNUITFromAT(verificationId, payload);

      return reply.send({
        status: result.status,
        data: result.data,
        message: result.message,
      });
    } catch (err: any) {
  

  return reply.status(500).send({
    error: "Erro consulting NUIT",
    details: {
      message: err?.message || "Unknown Error",
      stack: err?.stack || null,
      code: err?.code || null,
    }
  });
}
}
}