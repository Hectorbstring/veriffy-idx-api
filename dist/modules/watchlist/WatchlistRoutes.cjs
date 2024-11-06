"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/modules/watchlist/WatchlistRoutes.ts
var WatchlistRoutes_exports = {};
__export(WatchlistRoutes_exports, {
  WatchlistRoutes: () => WatchlistRoutes
});
module.exports = __toCommonJS(WatchlistRoutes_exports);

// src/database/index.ts
var import_client = require("@prisma/client");
var prismaClient = new import_client.PrismaClient();
var database_default = prismaClient;

// src/modules/watchlist/WatchlistService.ts
var WatchlistService = class {
  async create({ status, type, dependsOn, results, progress, priority, productId }) {
    const newWatchlist = await database_default.watchlist.create({
      data: {
        status,
        type,
        dependsOn,
        results,
        progress,
        priority,
        product: {
          connect: { id: productId }
        }
      }
    });
    return newWatchlist;
  }
};

// src/modules/watchlist/WatchlistController.ts
var WatchlistController = class {
  async create(request, reply) {
    const { status, type, dependsOn, results, progress, priority, productId } = request.body;
    const watchlistService = new WatchlistService();
    const watchlist = await watchlistService.create({
      status,
      type,
      dependsOn,
      results,
      progress,
      priority,
      productId
    });
    reply.send(watchlist);
  }
};

// src/modules/watchlist/WatchlistRoutes.ts
async function WatchlistRoutes(fastify) {
  fastify.post("/watchlist", async (request, reply) => {
    return new WatchlistController().create(request, reply);
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  WatchlistRoutes
});
