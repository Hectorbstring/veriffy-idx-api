import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { WorkflowController } from "./workflow.controller";
import { WorkflowService } from "./workflow.service";
import { CreateWorkflowInput } from "./workflow.schema";
import { IdentityVerificationService } from "../identityVerification/IdentityVerificationService";

export async function WorkflowRoutes(fastify: FastifyInstance) {
    const workflowService = new WorkflowService(new IdentityVerificationService());
    const workflowController = new WorkflowController(workflowService);

    fastify.post("/workflows", async (request: FastifyRequest<{Body: CreateWorkflowInput;}>,
        reply: FastifyReply) => {
        return workflowController.createWorkflowHandler(request, reply)
    })
    // fastify.get("/workflows", async (request: FastifyRequest, reply: FastifyReply) => {
    //     return workflowController.listAllWorkflows(reply)
    // })
    fastify.get("/workflows/:id", async (request: FastifyRequest, reply: FastifyReply) => {
        return workflowController.getWorkflow(request, reply)
    })
    fastify.get("/", async (request: FastifyRequest, reply: FastifyReply) => {
        return reply.status(200).send({"message":"Hello world"})
    })
    // fastify.put("/workflows/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    //     return workflowController.updateWorkflow(request, reply)
    // })
    fastify.delete("/workflows/:id", async (request: FastifyRequest, reply: FastifyReply) => {
        return workflowController.deleteWorkflow(request, reply)
    })
}