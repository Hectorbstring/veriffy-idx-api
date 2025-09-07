import { FastifyReply, FastifyRequest } from "fastify";
import {
  ProcessIDScanRequestBody,
  ProcessLivenessRequestBody,
  ProcessWithExternalReferenceRequestBody
} from "./processRequest.model";
import axios, { AxiosResponse } from "axios";
import {
  FacetecAuthorizationHeaders,
  generateAuthorizationHeaders,
} from "../facetec_header_builder";
import logger from "../../../../utils/logger";

class ProcessRequestController {
  async processRequest(
    request: FastifyRequest<{ Body: ProcessLivenessRequestBody | ProcessIDScanRequestBody | ProcessWithExternalReferenceRequestBody }>,
    reply: FastifyReply
  ): Promise<AxiosResponse> {

    const { operation, requestBlob, externalDatabaseRefID } = request.body as any;
    if (!requestBlob || !operation) {
      return reply.status(400).send({ error: "Missing requestBlob or operation fields" });
    }
    
    //Headers processing
    const ipAddress: string = request.ip;
    const userAgent = request.headers["user-agent"] || "";
    const headers: FacetecAuthorizationHeaders = generateAuthorizationHeaders(
      ipAddress,
      userAgent
    );
    
    //Checking operation type to call the right processor
    switch (operation) {
      case "LIVENESS":
        // Call Liveness processor
        break;
      case "ID_SCAN":
        // Call ID Scan processor
        break;
       default:
        
       if(!externalDatabaseRefID || externalDatabaseRefID.trim() === ""){
        return reply.status(400).send({ error: "Missing externalDatabaseRefID" });
       }
        break;
    }
    try {
      logger.info("Sending request to Biometric API");
      const response: AxiosResponse = await axios.post(
        `${process.env.FACETEC_BASE_URL}/process-request`,
        { requestBlob, externalDatabaseRefID },
        { headers:{ "X-Device-Key": request.headers["x-device-key"],
            "Content-Type": request.headers["content-type"],
            "X-User-Agent": request.headers["x-user-agent"],
            "User-Agent": request.headers["user-agent"],
            "X-FT-IPAddress": ipAddress.split(":")[0],
          },
        }
      );
      logger.info
      return response;
    } catch (error) {
     logger.error("Error while requesting  biometric services:", error);
      return reply.status(500).send(error);
    }
   
  };

}

export { ProcessRequestController };