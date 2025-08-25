// src/utils/authMiddleware.ts

import axios from "axios";
import { FastifyError, FastifyRequest } from "fastify";
import { ErrorMessages } from "zod-to-json-schema";
import logger from "./logger";

export async function verifyAuth(request: FastifyRequest): Promise<boolean> {
  const authHeader = request.headers["authorization"];
  


  const apiKey = request.headers["x-api-key"] || request.headers["apikey"];
  const tenantId = request.headers["tenant"] || request.headers["tenantId"];

  // Check mutual exclusivity
  const usingJwt = !!authHeader;
  const usingApiKey = !!apiKey && !!tenantId;

  if ((usingJwt && usingApiKey) || (!usingJwt && !usingApiKey)) {
    console.error("Invalid authentication: must use either JWT or API key + tenantId");
    return false;
  }

  try {
    // Send to middleware for verification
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
    
    return response.status === 200 && response.data;
  } catch (error) {
    logger.info("Middleware auth failed:", (error as FastifyError).message || error);
    console.error("Middleware auth failed:", (error as FastifyError).message || error);
    return false;
  }
}

