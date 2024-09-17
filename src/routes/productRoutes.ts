import { FastifyInstance, FastifyPluginOptions, FastifyRequest, FastifyReply } from "fastify";
import { CreateProductController } from "../controller/productController/CreateProductController";


export async function productRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/products", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateProductController().handle(request,reply)
    })
}