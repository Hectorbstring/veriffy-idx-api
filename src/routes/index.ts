import { FastifyInstance } from "fastify";
import { WorkflowRoutes } from "../modules/workflow/workflow.route";
import { WatchlistRoutes } from "../modules/products/watchlist/watchlist.routes";
import { IdentityVerificationRoutes } from "../modules/products/identityVerification/identityVerification.route";

export async function routes(fastify: FastifyInstance) {
  fastify.register(WorkflowRoutes);
  fastify.register(IdentityVerificationRoutes);
  fastify.register(WatchlistRoutes);
}
