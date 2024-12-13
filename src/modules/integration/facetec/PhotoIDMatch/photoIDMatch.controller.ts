import { FastifyReply, FastifyRequest } from "fastify";
import {
  IDScanRequestBody,
  MatchFaceScanRequestBody,
  PhotoIDMatchRequestBody,
} from "./photoIDMatch.models";
import axios, { AxiosResponse } from "axios";
import {
  FacetecAuthorizationHeaders,
  generateAuthorizationHeaders,
} from "../facetec_header_builder";

class PhotoIDMatchController {
  async matchIDWithThePhoto(
    request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    const {
      externalDatabaseRefID,
      idScan,
      idScanBackImage,
      idScanFrontImage,
      minMatchLevel,
    } = request.body;

    const ipAddress: string = request.ip;
    const userAgent = request.headers["user-agent"] || "";

    const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
      ipAddress,
      userAgent
    );

    try {
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/match-3d-2d-idscan`,
        {
          externalDatabaseRefID,
          idScan,
          idScanBackImage,
          idScanFrontImage,
          minMatchLevel,
        },
        {
          headers: {
            "X-Device-Key": headers["X-Device-Key"],
            "X-User-Agent": headers["X-User-Agent"],
            "Content-Type": headers["Content-Type"],
            "X-FT-IPAddress": headers["X-Forwarded-For"],
          },
        }
      );

      console.log(response.data);
      return response;
    } catch (error) {
      console.log(error);
      return reply.status(500).send(error);
    }
  }

  async matchFaceScans(
    request: FastifyRequest<{ Body: MatchFaceScanRequestBody }>,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    const {
      faceScan,
      auditTrailImage,
      lowQualityAuditTrailImage,
      externalDatabaseRefID,
    } = request.body;

    const ipAddress: string = request.ip;
    const userAgent = request.headers["user-agent"] || "";

    const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
      ipAddress,
      userAgent
    );

    try {
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/match-3d-3d`,
        {
          faceScan,
          auditTrailImage,
          lowQualityAuditTrailImage,
          externalDatabaseRefID,
        },
        {
          headers: {
            "X-Device-Key": headers["X-Device-Key"],
            "X-User-Agent": headers["X-User-Agent"],
            "Content-Type": headers["Content-Type"],
            "X-FT-IPAddress": headers["X-Forwarded-For"],
          },
        }
      );

      console.log(response.data);

      return response;
    } catch (error) {
      console.log(error);
      return reply.status(500).send(error);
    }
  }

  async scanIDOnly(
    request: FastifyRequest<{ Body: IDScanRequestBody }>,
    reply: FastifyReply
  ): Promise<AxiosResponse> {
    const { idScan, idScanBackImage, idScanFrontImage } = request.body;

    const ipAddress: string = request.ip;
    const userAgent: string = request.headers["user-agent"] || "";

    const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
      ipAddress,
      userAgent
    );

    try {
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/idscan-only`,
        {
          idScan,
          idScanBackImage,
          idScanFrontImage,
        },
        {
          headers: {
            "X-Device-Key": headers["X-Device-Key"],
            "X-User-Agent": headers["X-User-Agent"],
            "Content-Type": headers["Content-Type"],
            "X-FT-IPAddress": headers["X-Forwarded-For"],
          },
        }
      );

      console.log(response.data);

      return response;
    } catch (error) {
      console.log(error);
      return reply.status(500).send(error);
    }
  }
}

export { PhotoIDMatchController };
