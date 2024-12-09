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
        `https://api.facetec.com/api/v3.1/biometrics/status`,
        {
          headers: {
            "X-Device-Key": headers["X-Device-Key"],
            "Content-Type": headers["Content-Type"],
          },
        }
      );

      // console.log({responseBody})
      return responseBody.data;
    } catch (err) {
      const error = err as any;
      console.error(error + "kofanoioba");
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
      const { faceScan, auditTrailImage, lowQualityAuditTrailImage } =
        request.body;
      const ipAddress: string = request.ip;
      const userAgent = request.headers["user-agent"] || "";

      const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
        ipAddress,
        userAgent
      );

      console.log(request.headers);
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/liveness-3d`,
        { faceScan, auditTrailImage, lowQualityAuditTrailImage },
        {
          headers: {
            "X-Device-Key": headers["X-Device-Key"],
            "X-User-Agent": headers["X-User-Agent"],
            "Content-Type": headers["Content-Type"],
            "X-Forwarded-For": headers["X-Forwarded-For"],
            // "X-FT-IPAddress": headers["X-Forwarded-For"],
          },
        }
      );

      console.log({livenesscheckHeaders: response.headers})
      return response;
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }
}

export { LivenessCheckController };
