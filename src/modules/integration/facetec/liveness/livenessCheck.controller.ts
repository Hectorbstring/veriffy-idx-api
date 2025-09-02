import axios, { AxiosResponse } from "axios";
import { FastifyReply, FastifyRequest } from "fastify";
import { LivenessRequestBody } from "./livenessCheck.models";
import {
  FacetecAuthorizationHeaders,
  generateAuthorizationHeaders,
} from "../facetec_header_builder";

class LivenessCheckController {
  async checkStatus(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    try {
      const ipAddress: string = request.ip;
      const userAgent = request.headers["user-agent"] || "";

      const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
        ipAddress,
        userAgent
      );
      const responseBody: AxiosResponse = await axios.get(
        `${process.env.FACETEC_BASE_URL}/status`,
        {
          headers: {
            "X-Device-Key": request.headers["x-device-key"],
            "Content-Type": request.headers["content-type"],
            "X-User-Agent": request.headers["x-user-agent"],
            "User-Agent": request.headers["user-agent"],
            "X-FT-IPAddress": ipAddress.split(":")[0],
          },
        }
      );

      return responseBody.data;
    } catch (err) {
      const error = err as any;
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async checkLiveness(
    request: FastifyRequest<{ Body: LivenessRequestBody }>
  ): Promise<AxiosResponse> {
    try {
      const {
        faceScan,
        auditTrailImage,
        lowQualityAuditTrailImage,
        sessionId,
      } = request.body;
      const ipAddress: string = request.ip;
      const userAgent = request.headers["user-agent"] || "";

      // const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
      //   ipAddress,
      //   userAgent
      // );

      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/liveness-3d`,
        { faceScan, auditTrailImage, lowQualityAuditTrailImage, sessionId },
        {

          //
          headers: {
            "X-Device-Key": request.headers["x-device-key"],
            "Content-Type": request.headers["content-type"],
            "X-User-Agent": request.headers["x-user-agent"],
            "User-Agent": request.headers["user-agent"],
            "X-FT-IPAddress": ipAddress.split(":")[0],
          },
        }
      );

      return response;
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }
}

export { LivenessCheckController };
