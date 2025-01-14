import { FastifyInstance } from "fastify";
import { WorkflowRoutes } from "../modules/workflow/workflow.route";
import { WatchlistRoutes } from "../modules/products/watchlist/watchlist.routes";
import { IdentityVerificationRoutes } from "../modules/products/identityVerification/identityVerification.route";
import { facetecRoutes } from "../modules/integration/facetec/facetec.route";
import { VerificationRoutes } from "../modules/verification/verification.route";

export async function routes(fastify: FastifyInstance) {
  fastify.register(WorkflowRoutes);
  fastify.register(IdentityVerificationRoutes);
  fastify.register(WatchlistRoutes);
  fastify.register(facetecRoutes);
  fastify.register(VerificationRoutes);
}
