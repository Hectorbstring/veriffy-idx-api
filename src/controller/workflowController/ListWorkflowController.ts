import { FastifyRequest, FastifyReply } from "fastify";
import { ListWorkflowService } from "../../services/workflowService/ListWorkflowService";

class ListWorkflowController {
    async handle(request: FastifyRequest, reply: FastifyReply) {
        const listWorkflowService = new ListWorkflowService()
        const workflows = await listWorkflowService.execute()

        reply.send(workflows)
    }

    async handleWorkflow(request: FastifyRequest, reply: FastifyReply) {
        const { id: workflowId } = request.params as { id: string };
        const listWorkflowService = new ListWorkflowService()
        const workflows = await listWorkflowService.findWorkflow(workflowId)
        reply.send(workflows)
    }
}

export { ListWorkflowController }