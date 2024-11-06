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

// src/modules/watchlist/WatchlistService.ts
var WatchlistService_exports = {};
__export(WatchlistService_exports, {
  WatchlistService: () => WatchlistService
});
module.exports = __toCommonJS(WatchlistService_exports);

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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  WatchlistService
});
