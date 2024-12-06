import { FastifyReply, FastifyRequest } from "fastify";
import { PhotoIDMatchRequestBody } from "./photoIDMatch.models";
import axios, { AxiosResponse } from "axios";
import {
  FacetecAuthorizationHeaders,
  generateAuthorizationHeaders,
} from "../facetec_header_builder";

class PhotoIDMatchController {
  async matchIDWithThePhoto(
    request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
    reply: FastifyReply
  ) {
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
        { headers: {
          "X-Device-Key": headers["X-Device-Key"],
          "X-User-Agent": headers["X-User-Agent"],
          "Content-Type": headers["Content-Type"],
          "X-Forwarded-For": headers["X-Forwarded-For"],
        } }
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