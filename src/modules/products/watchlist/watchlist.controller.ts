import {
  FastifyRequest,
  FastifyReply,
  FastifyBaseLogger,
  FastifySchema,
  FastifyTypeProviderDefault,
  RawServerDefault,
  RouteGenericInterface,
} from "fastify";
import { RefinitivController } from "../../integration/refinitiv/refinitiv.controller";
import { ScreeningCaseRequest } from "../../integration/refinitiv/refinitiv.models";
import { WatchlistService } from "./watchlist.service";
import { AxiosResponse } from "axios";
import { WorkflowService } from "../../workflow/workflow.service";
import { ResolveFastifyRequestType } from "fastify/types/type-provider";
import { IncomingMessage, ServerResponse } from "http";
import { SerproController } from "../../integration/serpro/serpro.controller";

class WatchlistController {

  constructor(private readonly workflowService: WorkflowService,
    private readonly serproController: SerproController
  ) {}

  async getCPF(request: FastifyRequest, reply: FastifyReply) {
    try {
      // const { workflowId } = request.params as { workflowId: string };

      // await this.workflowService.findById(workflowId);

      const response:AxiosResponse = await this.serproController.getCPF(request,reply);

      return reply.status(200).send(response.data)

    } catch (err) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }
  private refinitivController = new RefinitivController();
  private watchlistService = new WatchlistService();

  async screeningCases(
    request: FastifyRequest<{ Body: ScreeningCaseRequest }>,
    reply: FastifyReply
  ) {
    try {
      const response: AxiosResponse =
        await this.refinitivController.screeningCases(request, reply);

      const data = response.data;

      const { workflowId } = request.params as { workflowId: string };

      const watchlist = await this.watchlistService.create({
        workflowId,
        screeningData: JSON.stringify(data),
      });

      return reply.status(201).send(data);
    } catch (err) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async caseDetails(
    request: FastifyRequest<{
      Headers: {
        worldcheckID: string;
      };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { workflowId } = request.params as { workflowId: string };

      await new WorkflowService().findById(workflowId);

      const response: AxiosResponse =
        await this.refinitivController.getScreeningDetails(request, reply);

      return reply.status(201).send(response.data);
    } catch (err) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }
}
export { WatchlistController };
