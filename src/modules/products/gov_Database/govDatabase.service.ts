import prismaClient from "../../../database";
import axios from "axios";
import { sendWebhook } from "./services/webhook_service"; 
import { triggerWebhook } from "../../../utils/webhooks";

export class NuibService {
  async saveNuibRequest(data: {
    verificationId: string;
    msgId: string;
    status: "pending" | "error" | "done";
    errorCodes?: string[];
  }) {
    return prismaClient.nuibRequest.create({
      data: {
        verificationId: data.verificationId,
        msgId: data.msgId,
        status: data.status,
        errorCodes: data.errorCodes || [],
        requestedAt: new Date(),
      },
    });
  }

async getPendingRequests() {
  return prismaClient.nuibRequest.findMany({
    where: {
      status: "pending",
    },
    include: {
      verification: {
        include: {
          workflow: {
            select: {
              tenantId: true,
            },
          },
        },
      },
    },
  });
}



  async markAsDone(id: string, nuibValue: string) {
    return prismaClient.nuibRequest.update({
      where: { id },
      data: {
        status: "done",
        nuibNumber: nuibValue,
        completedAt: new Date(),
      },
    });
  }

  async markAsError(id: string, errorCodes: string[]) {
    return prismaClient.nuibRequest.update({
      where: { id },
      data: {
        status: "error",
        errorCodes,
      },
    });
  }
}

export class NuitService{
      async checkNUITFromAT(
  verificationId: string,
  payload: { idNumber: string; idType: string; taxpayerName: string }
) {
  const formattedPayload = {
    idNumber: {
      IdTypeDesc: payload.idType,
      value: payload.idNumber,
    },
    taxpayerName: payload.taxpayerName,
  };

  const response = await axios.post(
    `${process.env.NUIT_BASE_URL}/search`,
    formattedPayload,
    {
      headers: { "Content-Type": "application/json" },
    }
  );

  const { was_found, results } = response.data;

  if (was_found && results?.length > 0) {
    const nuitData = results[0];

    // 🔍 Obter o tenantId da verificação via workflow
    const verification = await prismaClient.verification.findUnique({
      where: { verificationId },
      include: { workflow: true },
    });

    const tenantId = verification?.workflow?.tenantId;

    if (!tenantId) {
      throw new Error("Tenant ID not found for this verification");
    }

    // 💾 Salva os dados no banco
    await prismaClient.verification.update({
      where: { verificationId },
      data: {
        NuitRequest: {
          upsert: {
            create: {
              data: nuitData,
              status: "completed",
            },
            update: {
              data: nuitData,
              status: "completed",
            },
          },
        },
      },
    });

    // 🔔 Aciona o webhook
    await triggerWebhook("NUIT.emitido", tenantId, {
      verificationId,
      ...nuitData,
    });

    return { status: "completed", data: nuitData, message: "NUIT found and saved" };
  }
else {
    // Marca como pending para verificar depois
    await prismaClient.verification.update({
      where: { verificationId: verificationId },
      data: {
        NuitRequest: {
          upsert: {
            create: { status: "pending" },
            update: { status: "pending" },
          },
        },
      },
    });

    return { status: "pending", data: null, message: "NUIT not found" };
  
}
      }
    }