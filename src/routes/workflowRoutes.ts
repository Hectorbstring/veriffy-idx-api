import { FastifyInstance, FastifyPluginOptions, FastifyRequest, FastifyReply } from "fastify";
import { CreateWorkflowController } from "../controller/workflowController/CreateWorkflowController";
import { ListWorkflowController } from "../controller/workflowController/ListWorkflowController";
import { DeleteWorkflowController } from "../controller/workflowController/DeleteWorkflowController";

export async function workflowRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/workflow", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateWorkflowController().handle(request,reply)
    })

    fastify.get("/workflow", async (request: FastifyRequest, reply: FastifyReply) => {
        return new ListWorkflowController().handle(request,reply)
    })

    fastify.get("/workflow/:id", async (request: FastifyRequest, reply: FastifyReply) => {
        return new ListWorkflowController().handleWorkflow(request,reply)
    })

    fastify.delete("/workflow", async (request: FastifyRequest, reply: FastifyReply) => {
        return new DeleteWorkflowController().handle(request,reply)
    })
}
