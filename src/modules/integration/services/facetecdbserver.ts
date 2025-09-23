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
  app.log.info(`Incoming request: ${request.method} ${request.url}`);
});

app.addHook("onResponse", async (request, reply) => {
  app.log.info(`Response sent: status=${reply.statusCode}`);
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
        { thirdPartyReference, receivedSignature: x_signature },
        "Looking up session"
      );

      // ---- Autenticação via X-Signature ----
      if (x_signature !== SECRET_SIGNATURE) {
        app.log.warn(
          { thirdPartyReference, expectedSignature: SECRET_SIGNATURE },
          "Invalid signature"
        );
        return reply.status(403).send({ detail: "Invalid signature" });
      }

      try {
        try {
  app.log.info("Checking MongoDB connection with ping...");
  await client.db(DB_NAME).command({ ping: 1 });
  app.log.info("MongoDB already connected");
} catch {
  app.log.info("MongoDB not connected. Connecting...");
  await client.connect();
  app.log.info("MongoDB connection established");
}


        const db = client.db(DB_NAME);
        app.log.info({ DB_NAME, COLLECTION }, "Using database and collection");

        const session = await db
          .collection(COLLECTION)
          .findOne({ externalDatabaseRefID: thirdPartyReference });

        app.log.info(
          { thirdPartyReference, found: !!session },
          "Session lookup result"
        );

        if (!session) {
          return reply.status(404).send({ detail: "Session not found" });
        }

        if (!Array.isArray(session.data)) {
          app.log.error(
            { type: typeof session.data },
            "Session data is not an array"
          );
          return reply
            .status(400)
            .send({ detail: "Invalid session data format" });
        }

        const response: any = {
          liveness: null,
          enrollment3d: null,
          match3d2dIdscan: null,
        };

        for (const [index, item] of session.data.entries()) {
          const path = item.httpCallInfo?.path || "";
          app.log.info({ index, path }, "Processing session item");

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

            default:
              app.log.warn({ path }, "Unknown path found in session item");
          }
        }

        app.log.info(
          { thirdPartyReference, responseKeys: Object.keys(response) },
          "Final verification result prepared"
        );

        return response;
      } catch (err: any) {
        app.log.error(
          { error: err.message, stack: err.stack },
          "Error while fetching session"
        );
        throw err;
      }
    }
  );
}
