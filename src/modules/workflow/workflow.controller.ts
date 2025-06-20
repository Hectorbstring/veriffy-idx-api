import { FastifyRequest, FastifyReply } from "fastify";
import { WorkflowService } from "./workflow.service";
import { workflowSchema } from "./workflow.schema";
import { Console } from "console";

class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

async createWorkflowHandler(request: FastifyRequest, reply: FastifyReply, isAuthenticated: JSON) {
  const body = {
    ...isAuthenticated,      // dados do usuário autenticado, incluindo clientID e tenantId
    ...request.body          // dados do workflow enviados na requisição
  };
    if (body.clientID && !body.clientId) {
    body.clientId = body.clientID;
  }

  if (!body.clientID || !body.tenantId) {
    return reply.status(400).send({ error: "Client ID and Tenant ID are required." });
  }

  console.log("Creating workflow with body:", body);

  const validatedData = workflowSchema.create.parse(body);

  const workflow = await this.workflowService.create(validatedData);

  return reply.status(201).send(workflow);
}


 async getWorkflow(request: FastifyRequest, reply: FastifyReply, isAuthenticated: any) {
  const { id } = request.params as { id: string };

  if (!isAuthenticated?.tenantId) {
    return reply.status(400).send({ error: "Tenant ID is required." });
  }

  const workflow = await this.workflowService.findById({
    workflowId: id,
    tenantId: isAuthenticated.tenantId,
  });

  return reply.send(workflow);
}


async renameWorkflow(request: FastifyRequest, reply: FastifyReply, isAuthenticated: any) {
  const { id: workflowId } = request.params as { id: string };

  if (!isAuthenticated?.tenantId) {
    return reply.status(400).send({ error: "Tenant ID is required." });
  }

  const validatedData = workflowSchema.rename.parse(request.body);

  const workflow=await this.workflowService.renameWorklflow({
    workflowName: validatedData.workflowName,
    id: workflowId,
    tenantId: isAuthenticated.tenantId,
  });

  return reply.status(204).send(workflow);
}


  async deleteWorkflow(request: FastifyRequest, reply: FastifyReply, isAuthenticated: any) {
  const { id } = request.params as { id: string };

  if (!isAuthenticated?.tenantId) {
    return reply.status(400).send({ error: "Tenant ID is required." });
  }

  await this.workflowService.deleteById({ id, tenantId: isAuthenticated.tenantId });

  return reply.status(204).send();
}

}
export { WorkflowController };
