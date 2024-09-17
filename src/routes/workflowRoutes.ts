import { FastifyInstance, FastifyPluginOptions, FastifyRequest, FastifyReply } from "fastify";
import { CreateWorkflowController } from "../controller/workflowController/CreateWorkflowController";
import { ListWorkflowController } from "../controller/workflowController/ListWorkflowController";
import { DeleteWorkflowController } from "../controller/workflowController/DeleteWorkflowController";

export async function workflowRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
    fastify.post("/workflows", async (request: FastifyRequest, reply: FastifyReply) => {
        return new CreateWorkflowController().handle(request,reply)
    })

    fastify.get("/workflows", async (request: FastifyRequest, reply: FastifyReply) => {
        return new ListWorkflowController().handle(request,reply)
    })

    fastify.get("/workflows/:id", async (request: FastifyRequest, reply: FastifyReply) => {
        return new ListWorkflowController().handleWorkflow(request,reply)
    })

    fastify.delete("/workflows", async (request: FastifyRequest, reply: FastifyReply) => {
        return new DeleteWorkflowController().handle(request,reply)
    })

    //hurguhghgbjhik

    //re;ber rbhe pi vfekonoief 
}
