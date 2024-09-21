import { FastifyRequest, FastifyReply } from "fastify";
import { WatchlistService } from "./WatchlistService";

class WatchlistController {
  async create(request: FastifyRequest, reply: FastifyReply) {
    const { status, type, dependsOn, results, progress, priority, productId } = request.body as {
      status: string, type: string, dependsOn: string[], results: string[], progress: number;
      priority: string, productId: string
    };
    const watchlistService = new WatchlistService();
    const watchlist = await watchlistService.create({
      status, type, dependsOn, results, progress, priority, productId
    });
    reply.send(watchlist);
  }
}
export { WatchlistController };
