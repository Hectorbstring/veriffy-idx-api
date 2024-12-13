import { RefinitivController } from "../../integration/refinitiv/refinitiv.controller";
import { ScreeningCaseRequest } from "../../integration/refinitiv/refinitiv.models";
import { SerproController } from "../../integration/serpro/serpro.controller";
import { WorkflowService } from "../../workflow/workflow.service";
import { WatchlistController } from "./watchlist.controller";
import { FastifyRequest, FastifyInstance, FastifyReply } from "fastify";

const refinitivController: RefinitivController = new RefinitivController();

export async function WatchlistRoutes(fastify: FastifyInstance) {
  const watchlistController: WatchlistController = new WatchlistController(
    new WorkflowService(),
    new SerproController()
  );
  fastify.post(
    "/workflows/:workflowId/verifications/products/watchlist/cases",
    async (
      request: FastifyRequest<{ Body: ScreeningCaseRequest }>,
      reply: FastifyReply
    ) => {
      return watchlistController.screeningCases(request, reply);
    }
  );

  fastify.get(
    "/workflows/:workflowId/verifications/products/watchlist/cases/:worldcheckID/details",
    async (
      request: FastifyRequest<{
        Headers: {
          worldcheckID: string;
        };
      }>,
      reply: FastifyReply
    ) => {
      return watchlistController.caseDetails(request, reply);
    }
  );

  fastify.get(
    "/workflows/:workflowId/verifications/products/watchlist/cpf/:ni",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return watchlistController.getCPF(request, reply);
    }
  );
}
