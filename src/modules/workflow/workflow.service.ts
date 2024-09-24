import prismaClient from "../../database";
import { CreateWorkflowInput } from "./workflow.schema";
import { Workflow } from "./workflow.models";

class WorkflowService {

  async update(id: string, workflowToUpdate: Workflow) {

    workflowToUpdate.$updatedAt = new Date();

    try {
      const updatedWorkflow = await prismaClient.workflow.update({
        where: { id },
        data: {
          workflowName: workflowToUpdate.$workflowName,
          apiVersion: workflowToUpdate.$apiVersion,
          thirdPartyReference: workflowToUpdate.$thirdPartyReference,
          isComplete: workflowToUpdate.$isComplete,
          hasError: workflowToUpdate.$hasError,
          errorDetails: workflowToUpdate.$errorDetails,
          priority: workflowToUpdate.$priority,
          updatedAt: undefined,
          dueDate: workflowToUpdate.$dueDate,
          initiatedBy: workflowToUpdate.$initiatedBy,
          clientId: workflowToUpdate.$clientId,
          tenantId: workflowToUpdate.$tenantId,
          requiredProducts: workflowToUpdate.$requiredProducts,
          tags: workflowToUpdate.$tags,
          comment: {
              create: workflowToUpdate.$comment.map(c => ({
                  user: c.user,
                  comment: c.comment,
                  timestamp: c.timestamp,
              })),
          },
          auditTrail: {
              create: workflowToUpdate.$auditTrail.map(a => ({
                  action: a.action,
                  by: a.by,
                  timestamp: a.timestamp,
                  from: a.from,
                  to: a.to,
              })),
          },
          notification: {
              create: workflowToUpdate.$notification.map(n => ({
                  type: n.type,
                  sentAt: n.sentAt,
                  message: n.message,
              })),
          },
        },
      })
      return updatedWorkflow;
    } catch (error) {
      console.error('Failed to push data:', error);
      throw error
    }
  }

  async create(input: CreateWorkflowInput) {
  
    const newWorkflow = await prismaClient.workflow.create({
      data: input 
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
