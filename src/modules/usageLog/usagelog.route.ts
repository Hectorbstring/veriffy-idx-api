import { FastifyInstance } from "fastify";
import { getUsageLogsController } from "./usagelog.controller";


export async function VerificationRoutes(fastify: FastifyInstance) {
fastify.get("/usage-logs", 
    // { preHandler: [authMiddleware] },
    async (req, reply) => {
        const logs = await getUsageLogsController(req);
        reply.send(logs);
    }
);
}