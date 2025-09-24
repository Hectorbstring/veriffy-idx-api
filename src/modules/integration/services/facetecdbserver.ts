import Fastify, { FastifyRequest, FastifyReply, FastifyInstance } from "fastify";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import logger from "../../../utils/logger";
import axios from "axios";

dotenv.config();

// ---- Endpoint ----
export default async function facetecdbserver(app: FastifyInstance) {
  app.get(
    "/dbservice/:thirdPartyReference",
    async (
      request: FastifyRequest<{ Params: { thirdPartyReference: string } }>,
      reply: FastifyReply
    ) => {
      const { thirdPartyReference } = request.params;
      const x_signature = request.headers["x-signature"];

      app.log.info(
        { thirdPartyReference, receivedSignature: x_signature },
        "Looking up session"
      );

      try {
      logger.info("Sending request to Biometric API");
      const session = await axios.get(
  `${process.env.FACETEC_SERVICE_URL}/dbservice/${thirdPartyReference}`,
  { headers: { "x-signature": x_signature } }
);
     return reply.status(200).send(session);
  } catch (error) {
    logger.info("Erro saving result:", error);
    return reply.status(500).send(error)
  } 

    }
  );
}
