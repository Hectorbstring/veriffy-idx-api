import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { LivenessCheckController } from "./liveness/livenessCheck.controller";
import { EnrollmentController } from "./enrollement/enrollement.controller";
import { PhotoIDMatchController } from "./PhotoIDMatch/photoIDMatch.controller";
import { PhotoIDMatchRequest } from "./PhotoIDMatch/photoIDMatch.models";
import { EnrollmentRequestData } from "./enrollement/enrollent.models";
import { LivenessRequestBody } from "./liveness/livenessCheck.models";

// const facetecAPI: AxiosInstance = axios.create({
//     baseURL: process.env.FACETEC_BASE_URL,
//     headers: {
//       "X-Device-Key": process.env.FACETEC_DEVICE_KEY,
//       "X-User-Agent": process.env.FACETEC_USER_AGENT,
//       "Content-Type": "application/json",
//     },
//   });
  
export async function facetecRoutes(fastify: FastifyInstance) {

  // Liveness routes
  fastify.get(
    "/facetec-status",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return new LivenessCheckController().checkStatus(request, reply);
    }
  );

  fastify.post(
    "/liveness-check",
    async (
      request: FastifyRequest<{ Body: LivenessRequestBody }>,
      reply: FastifyReply
    ) => {
      return new LivenessCheckController().checkLiveness(request, reply);
    }
  );

  // Enrollement routes
  fastify.post(
    "/enrollment",
    async (
      request: FastifyRequest<{ Body: EnrollmentRequestData }>,
      reply: FastifyReply
    ) => {
      return new EnrollmentController().enrollUser(request, reply);
    }
  );

  fastify.get(
    "/enrollment/:externalDatabaseRefID",
    async (
      request: FastifyRequest<{
        Params: { externalDatabaseRefID: string };
        Querystring: { storeAsFaceVector?: boolean };
      }>,
      reply: FastifyReply
    ) => {
      return new EnrollmentController().getEnrolledUser(request, reply);
    }
  );

  // PhotoIDMatch routes
  fastify.post("/photo-id-match",
    async ( request: FastifyRequest<{Body: PhotoIDMatchRequest}>, reply: FastifyReply) => {
        console.log("request hit")
        return new PhotoIDMatchController().matchIDWithThePhoto(request,reply)
    }
  );
}
