// src/utils/authMiddleware.ts

import axios from "axios";
// import { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ErrorMessages } from "zod-to-json-schema";
// import logger from "./logger";

// import axios from "axios";
import { FastifyRequest } from "fastify";
import logger from "./logger";// adjust your logger path
export function maskSecret(value: string, start = 4, end = 4): string {
  if (typeof value !== "string") return value;
  if (value.length <= start + end) {
    return value.slice(0, 1) + "..." + value.slice(-1);
  }
  return value.slice(0, start) + "..." + value.slice(-end);
}

type MaskableObject = Record<string, unknown>;

/**
 * Mask sensitive string fields inside a shallow object
 */
export function maskSensitiveInObject<
  T extends MaskableObject
>(
  obj: T,
  keys: string[] = [
    "apiKey",
    "apikey",
    "token",
    "tenantId",
    "tenantid",
    "tenantIdentifier",
    "email",
    "clientSecret",
    "clientSecretHash",
    "hashedKey",
    "salt",
  ]
): T {
  if (!obj || typeof obj !== "object") return obj;

  // cast para permitir escrita nos campos
  const result: Record<string, unknown> = { ...obj };

  for (const k of keys) {
    if (k in result && typeof result[k] === "string") {
      result[k] = maskSecret(result[k] as string);
    }
  }

  return result as T;
}
export async function verifyAuth(request: FastifyRequest) {
  // Normalize headers
  const authHeader = request.headers["authorization"];
  const apiKey = request.headers["x-api-key"] || request.headers["apikey"]  || request.headers["apiKey"];
  const tenantId = request.headers["tenant"] || request.headers["tenantid"] || request.headers["tenantId"];

  const usingJwt = !!authHeader;
  const usingApiKey = !!apiKey && !!tenantId;

  // Log normalized headers
  logger.info({
    msg: "verifyAuth - normalized headers",
    usingJwt,
    usingApiKey,
    apiKeyPresent: !!apiKey,
    tenantIdPresent: !!tenantId
  });

  // Mutual exclusivity validation
  if ((usingJwt && usingApiKey) || (!usingJwt && !usingApiKey)) {
    logger.warn("Invalid authentication method: both or none provided");
    return { success: false, error: "Invalid authentication method. Use either JWT or API key + tenantId." };
  }

  try {
    // Prepare headers for middleware
    const headersToSend = {
      ...(usingJwt && { authorization: authHeader }),
      ...(usingApiKey && { apikey: apiKey, tenantid: tenantId }),
    };

    logger.info({
      msg: "Sending authentication request to middleware",
      url: `${process.env.MIDDLEWARE_BASE_URL}/verify/auth`,
      headers: maskSensitiveInObject(headersToSend)
    });

    const response = await axios.post(
      `${process.env.MIDDLEWARE_BASE_URL}/verify/auth`,
      {},
      { headers: headersToSend }
    );

    if (response.status === 202 || response.status === 200) {
      logger.info({ msg: "Middleware authentication successful", status: response.status });
      return { success: true, data: response.data };
    } else {
      logger.warn({ msg: "Middleware authentication failed", status: response.status, data: response.data });
      return { success: false, error: "Authentication failed at middleware", details: response.data };
    }
  } catch (error: any) {
    logger.error({
      msg: "Middleware auth request failed",
      error: error.message,
      response: error.response?.data || null
    });
    return {
      success: false,
      error: "Middleware auth failed",
      details: error.response?.data || error.message
    };
  }
}



