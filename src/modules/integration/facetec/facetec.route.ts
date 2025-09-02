import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { LivenessCheckController } from "./liveness/livenessCheck.controller";
import { EnrollmentController } from "./enrollment/enrollment.controller";
import { PhotoIDMatchController } from "./PhotoIDMatch/photoIDMatch.controller";
import { PhotoIDMatchRequestBody } from "./PhotoIDMatch/photoIDMatch.models";
import { EnrollmentRequestBody } from "./enrollment/enrollment.models";
import { LivenessRequestBody } from "./liveness/livenessCheck.models";
import axios, { AxiosResponse } from "axios";
  
export async function facetecRoutes(fastify: FastifyInstance) {

  // Liveness routes
  fastify.get(
    "/facetec-status",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return new LivenessCheckController().checkStatus(request, reply);
    }
  );

  // Get facetec session token
 import { FastifyRequest, FastifyReply } from "fastify";
import axios, { AxiosResponse } from "axios";

fastify.get("/session-token", async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const ipAddress: string = request.ip;
    const userAgent = request.headers["user-agent"] || "";

    const response: AxiosResponse = await axios.post(
      `${process.env.FACETEC_BASE_URL}/session-token`,
      {}, // corpo vazio, se não houver dados
      {
        headers: {
          "X-Device-Key": request.headers["x-device-key"],
          "Content-Type": "application/json",
          "X-User-Agent": request.headers["x-user-agent"] || "",
          "User-Agent": userAgent,
          "X-FT-IPAddress": ipAddress.split(":")[0],
        },
      }
    );

    // ✅ Retorne apenas os dados
    return reply.send(response.data);

  } catch (error: any) {
    console.error(error);

    // ✅ Trate erro sem referências circulares
    if (error.response) {
      return reply.status(error.response.status).send({
        message: error.message,
        data: error.response.data,
      });
    } else {
      return reply.status(500).send({ message: error.message });
    }
  }
});

  fastify.post(
    "/liveness-check",
    async (
      request: FastifyRequest<{ Body: LivenessRequestBody }>,
      reply: FastifyReply
    ) => {
      return new LivenessCheckController().checkLiveness(request);
    }
  );

  // Enrollement routes
  fastify.post(
    "/enrollment",
    async (
      request: FastifyRequest<{ Body: EnrollmentRequestBody }>,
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
    async ( request: FastifyRequest<{Body: PhotoIDMatchRequestBody}>, reply: FastifyReply) => {
        console.log("request hit")
        return new PhotoIDMatchController().matchIDWithThePhoto(request,reply)
    }
  );
}
