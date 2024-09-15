import { FastifyInstance } from "fastify";
import { workflowRoutes } from "./workflowRoutes";
import { productRoutes } from "./productRoutes";

export async function routes(fastify: FastifyInstance) {
    fastify.register(workflowRoutes);
    fastify.register(productRoutes)

}
