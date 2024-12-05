import { FastifyInstance } from "fastify";
import { WorkflowRoutes } from "../modules/workflow/workflow.route";
import { IdentityVerificationRoutes } from "../modules/products/identityVerification/IdentityVerification.route";
import { RefinitivRoutes } from "../modules/integration/refinitiv/refinitiv.route";
import { WatchlistRoutes } from "../modules/products/watchlist/watchlist.routes";

export async function routes(fastify: FastifyInstance) {
  fastify.register(WorkflowRoutes, { prefix: "/api/v1" });
  fastify.register(IdentityVerificationRoutes, { prefix: "/api/v1" });
  // fastify.register(RefinitivRoutes,  { prefix: '/api/v1' })
  fastify.register(WatchlistRoutes, { prefix: "/api/v1" });

  // fastify.register(facetecRoutes)
}
