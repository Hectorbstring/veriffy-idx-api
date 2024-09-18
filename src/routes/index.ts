import { FastifyInstance } from "fastify";
import { workflowRoutes } from "./workflowRoutes";

export async function routes(fastify: FastifyInstance) {
    fastify.register(workflowRoutes);

}
