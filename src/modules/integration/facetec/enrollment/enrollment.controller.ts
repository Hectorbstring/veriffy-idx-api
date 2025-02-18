import { FastifyReply, FastifyRequest } from "fastify";
import { EnrollmentRequestBody } from "./enrollment.models";
import axios, { AxiosResponse } from "axios";
import {
  FacetecAuthorizationHeaders,
  generateAuthorizationHeaders,
} from "../facetec_header_builder";

class EnrollmentController {
  async enrollUser(
    request: FastifyRequest<{ Body: EnrollmentRequestBody }>,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    try {
      const {
        faceScan,
        auditTrailImage,
        lowQualityAuditTrailImage,
        externalDatabaseRefID,
        storeAsFaceVector,
      } = request.body;

      const ipAddress: string = request.ip;
      const userAgent = request.headers["user-agent"] || "";

      const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
        ipAddress,
        userAgent
      );

      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d`,
        {
          faceScan,
          auditTrailImage,
          lowQualityAuditTrailImage,
          externalDatabaseRefID,
          storeAsFaceVector,
        },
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

      return response;
    } catch (error: any) {
      console.error(error);
      return reply.status(500).send(error);
    }
  }

  async getEnrolledUser(
    request: FastifyRequest<{
      Params: { externalDatabaseRefID: string };
      Querystring: { storeAsFaceVector?: boolean };
    }>,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    try {
      const { externalDatabaseRefID } = request.params as {
        externalDatabaseRefID: string;
      };

      const { storeAsFaceVector } = request.query;

      const ipAddress: string = request.ip;
      const userAgent = request.headers["user-agent"] || "";

      const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
        ipAddress,
        userAgent
      );

      const response: AxiosResponse = await axios.get(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d/${externalDatabaseRefID}`,
        {
          headers: {
            "X-Device-Key": request.headers["x-device-key"],
            "Content-Type": request.headers["content-type"],
            "X-User-Agent": request.headers["x-user-agent"],
            "User-Agent": request.headers["user-agent"],
            "X-FT-IPAddress": ipAddress.split(":")[0],
          },
          params: { storeAsFaceVector },
        }
      );

      return response;
    } catch (error: any) {
      console.error(error);
      return reply.status(500).send(error);
    }
  }
}

export { EnrollmentController };
