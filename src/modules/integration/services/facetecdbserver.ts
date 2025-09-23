import Fastify, { FastifyRequest, FastifyReply, FastifyInstance } from "fastify";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const app = Fastify({ logger: true });

// ---- Configurações do MongoDB e Secret ----
const MONGO_URI = process.env.MONGO_URI!;
const DB_NAME = process.env.MONGO_DB_NAME!;
const COLLECTION = process.env.MONGO_COLLECTION!;
const SECRET_SIGNATURE = process.env.FACETEC_SIGNATURE_SECRET!;

// ---- MongoClient global ----
const client = new MongoClient(MONGO_URI);

// ---- Middleware de log ----
app.addHook("onRequest", async (request) => {
  app.log.info(`Request: ${request.method} ${request.url}`);
});

app.addHook("onResponse", async (request, reply) => {
  app.log.info(`Response: status=${reply.statusCode}`);
});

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
        `Looking up session for thirdPartyReference=${thirdPartyReference}`
      );

      // Autenticação via X-Signature
      if (x_signature !== SECRET_SIGNATURE) {
        app.log.warn(
          `Invalid signature for thirdPartyReference=${thirdPartyReference}`
        );
        return reply.status(403).send({ detail: "Invalid signature" });
      }

      try {
        if (!client.topology?.isConnected()) {
          await client.connect();
        }
        const db = client.db(DB_NAME);

        const session = await db
          .collection(COLLECTION)
          .findOne({ externalDatabaseRefID: thirdPartyReference });

        if (!session || !Array.isArray(session.data)) {
          app.log.warn(
            `No session found or data is not an array for thirdPartyReference=${thirdPartyReference}`
          );
          return reply
            .status(404)
            .send({ detail: "Session not found or invalid" });
        }

        const response: any = {
          liveness: null,
          enrollment3d: null,
          match3d2dIdscan: null,
        };

        for (const item of session.data) {
          const path = item.httpCallInfo?.path || "";

          switch (path) {
            case "/liveness":
              response.liveness = {
                date: item.callData?.date ?? null,
                additionalSessionData: item.additionalSessionData ?? null,
                result: item.result ?? null,
                auditTrailImage: item.data?.auditTrailImage ?? "",
                ageEstimation: item.ageEstimation ?? null,
                success: item.success ?? false,
              };
              break;

            case "/enrollment-3d":
              response.enrollment3d = {
                date: item.callData?.date ?? null,
                additionalSessionData: item.additionalSessionData ?? null,
                result: item.result ?? null,
                externalDatabaseRefID: item.externalDatabaseRefID ?? null,
                auditTrailImage: item.callData?.auditTrailImage ?? "",
                success: item.success ?? false,
              };
              break;

            case "/match-3d-2d-idscan":
              const data = item.data || {};
              response.match3d2dIdscan = {
                idScanResultsSoFar: item.idScanResultsSoFar ?? null,
                templateInfo: data.templateInfo || {},
                photoIDTamperingEvidenceFrontImage:
                  data.photoIDTamperingEvidenceFrontImage || "",
                photoIDTamperingEvidenceBackImage:
                  data.photoIDTamperingEvidenceBackImage || "",
                userConfirmedExtractedData:
                  data.userConfirmedExtractedData || {},
                photoIDSecondarySignatureCrop:
                  data.photoIDSecondarySignatureCrop || "",
                extractedNFCImage: data.extractedNFCImage || "",
                autoExtractedOCRData: data.autoExtractedOCRData || {},
                photoIDPrimarySignatureCrop:
                  data.photoIDPrimarySignatureCrop || "",
                photoIDFaceCrop: data.photoIDFaceCrop || "",
                photoIDFrontImage: data.photoIDFrontImage || "",
                photoIDFrontCrop: data.photoIDFrontCrop || "",
                photoIDBackImage: data.photoIDBackImage || "",
                photoIDBackCrop: data.photoIDBackCrop || "",
              };
              break;
          }
        }

        app.log.info(
          `Verification result prepared for thirdPartyReference=${thirdPartyReference}`
        );
        return response;
      } catch (err: any) {
        app.log.error(`Error while fetching session: ${err.message}`);
        throw err;
      }
    }
  );
}
