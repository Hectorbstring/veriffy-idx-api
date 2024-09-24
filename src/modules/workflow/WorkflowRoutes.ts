import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { WorkflowController } from "./WorkflowController";

export async function WorkflowRoutes(fastify: FastifyInstance) {
    fastify.post("/workflows", async (request: FastifyRequest, reply: FastifyReply) => {
        return new WorkflowController().create(request, reply)
    })
    fastify.get("/workflows", async (request: FastifyRequest, reply: FastifyReply) => {
        return new WorkflowController().list(reply)
    })
    fastify.get("/workflows/:id", async (request: FastifyRequest, reply: FastifyReply) => {
        return new WorkflowController().find(request, reply)
    })
    fastify.delete("/workflows", async (request: FastifyRequest, reply: FastifyReply) => {
        return new WorkflowController().delete(request, reply)
    })
    fastify.put("/workflows/:id", async (request: FastifyRequest, reply: FastifyReply) => {
        return new WorkflowController().create(request, reply)
    })
}
