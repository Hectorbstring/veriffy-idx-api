// src/utils/authMiddleware.ts

import axios from "axios";
import { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ErrorMessages } from "zod-to-json-schema";
import logger from "./logger";

export async function verifyAuth(request: FastifyRequest) {
  const authHeader = request.headers["authorization"];
  const apiKey = request.headers["apikey"];
  const tenantId = request.headers["tenantId"];

  const usingJwt = !!authHeader;
  const usingApiKey = !!apiKey && !!tenantId;

  if ((usingJwt && usingApiKey) || (!usingJwt && !usingApiKey)) {
    return { success: false, error: "Invalid authentication method. Use either JWT or API key + tenantId." };
  }

  try {
    const response = await axios.post(
      `${process.env.MIDDLEWARE_BASE_URL}/verify/auth`,
      {},
      {
        headers: {
          ...(usingJwt && { Authorization: authHeader }),
          ...(usingApiKey && { apikey: apiKey, tenantId: tenantId }),
        },
      }
    );

    return response.status === 200
      ? { success: true, data: response.data }
      : { success: false, error: "Authentication failed at middleware." };
  } catch (error) {
    return { success: false, error: "Middleware auth failed", details: (error as Error).message };
  }
}


