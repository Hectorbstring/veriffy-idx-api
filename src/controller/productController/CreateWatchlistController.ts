import { Priority } from "@prisma/client";
import { FastifyRequest, FastifyReply } from "fastify";
import { CreateWatchlistService } from "../../services/productService/CreateWatchlistService";

class CreateWatchlistController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    const { status, type, dependsOn, results, progress, priority, productId } =
      request.body as {
        status: string;
        type: string;
        dependsOn: string[];
        results: string[];
        progress: number;
        priority: Priority;
        productId: string;
      };

    const watchlistService = new CreateWatchlistService();

    const watchlist = await watchlistService.execute({
      status,
      type,
      dependsOn,
      results,
      progress,
      priority,
      productId,
    });

    reply.send(watchlist);
  }
}

export { CreateWatchlistController };
