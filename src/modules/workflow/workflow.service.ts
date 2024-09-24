import prismaClient from "../../database";
import { CreateWorkflowInput } from "./workflow.schema";

class WorkflowService {
  async create(input: CreateWorkflowInput) {
    /*const {
      workflowName,
      apiVersion,
      thirdPartyReference,
      isComplete,
      hasError,
      errorDetails,
      createdAt,
      updatedAt,
      priority,
      dueDate,
      initiatedBy,
      clientId,
      tenantId,
      requiredProducts,
    } = input; */
    const newWorkflow = await prismaClient.workflow.create({
      data: input /*{
        workflowName,
        apiVersion,
        thirdPartyReference,
        isComplete,
        hasError,
        errorDetails,
        createdAt,
        updatedAt,
        priority,
        dueDate,
        initiatedBy,
        clientId,
        tenantId,
        requiredProducts,
      },*/
    });
    const newProduct = await prismaClient.product.create({
      data: { workflowId: newWorkflow.id },
    });
    return { ...newWorkflow, product: newProduct };
  }

  async list() {
    const workflows = await prismaClient.workflow.findMany(
      {
      include: {
        product: {
          include: {
            identity_verification: true,
            watchlist: true,
            government_database: true,
            digital_signature_certificate: true,
            address_lookup: true,
            deceased_api: true,
            credit_score: true,
            ai_recommendation_assistant: true,

          },
        },
        auditTrail: true,
        notification: true,
        comment: true,
      },
    });
    return workflows;
  }

  async findById(id: string) {
    if (!id) {
      throw new Error("Workflow ID must be provided");
    }

    const workflow = await prismaClient.workflow.findUnique({
      where: {
        id: id,
      },
      include: {
        product: {
          include: {
            identity_verification: true,
            watchlist: true,
            government_database: true,
            digital_signature_certificate: true,
            address_lookup: true,
            deceased_api: true,
            credit_score: true,
            ai_recommendation_assistant: true,
          },
        },
        auditTrail: true,
        notification: true,
        comment: true,
      },
    });

    if (!workflow) {
      throw new Error(`Workflow with id ${id} not found`);
    }
    return workflow;
  }

  async deleteById(id: string) {
    await prismaClient.workflow.delete({
      where: {
        id: id,
      },
    });
    return { message: "Successfully deleted!" };
  }
}

export { WorkflowService };
