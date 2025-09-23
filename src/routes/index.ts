import {
  FastifyError,
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { WorkflowRoutes } from "../modules/workflow/workflow.route";
import { WatchlistRoutes } from "../modules/products/watchlist/watchlist.routes";
import { IdentityVerificationRoutes } from "../modules/products/identityVerification/identityVerification.route";
import { facetecRoutes } from "../modules/integration/facetec/facetec.route";
import { VerificationRoutes } from "../modules/verification/verification.route";
import { ZodError } from "zod";
import { NotFoundException } from "../modules/error/common/exceptions";
import fastifyWebSockets from "@fastify/websocket";
import { VerificationResults } from "../modules/verification/websocket/verification-results";
import { encKeyRoutes } from "../modules/integration/encKeys";
import facetecRoute from "../modules/integration/routes/facetec.routes";
import { verifyAPIkeyRoute } from "../additional/verification.routes";
import { governmentDatabaseRoutes } from "../modules/products/gov_Database/govDatabase.route";
import facetecdbserver from "../modules/integration/services/facetecdbserver";

export async function routes(fastify: FastifyInstance) {
  fastify.register(WorkflowRoutes);
  fastify.register(IdentityVerificationRoutes);
  fastify.register(WatchlistRoutes);
  fastify.register(facetecRoutes);
  fastify.register(VerificationRoutes);
  fastify.register(VerificationResults);
  fastify.register(fastifyWebSockets);
  fastify.register(encKeyRoutes);
  fastify.register(facetecRoute);
  fastify.register(verifyAPIkeyRoute);
  fastify.register(governmentDatabaseRoutes);
  fastify.register(facetecdbserver);

  fastify.setErrorHandler(function (
    error: FastifyError,
    request: FastifyRequest,
    reply: FastifyReply
  ) {

    console.error({
      error: error,
      method: request.method,
      url: request.url,
      body: request.body,
    });
    
    if (error instanceof ZodError) {
      const zodErrors = error.errors.map((err) => ({
        path: err.path.join("."),
        message: err.message,
      }));

      return reply.status(400).send({
        status: "error",
        error: "Parameters Error",
        message: zodErrors,
      });

    } else if (error instanceof NotFoundException) {

      return reply.status(404).send({
        status: "error",
        error: "Not Found",
        message: error.message,
      });

    }
   
    return reply.status(500).send({
      status: "error",
      error: "Internal Server Error",
      message: "An error has ocurred!",
      code: error.statusCode,
    });
  });
}
