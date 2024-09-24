import prismaClient from "../../database";
import { WorkflowProps } from "./WorkflowInterface"

interface updateWorkflowProps extends WorkflowProps {
  id: string
}

class WorkflowService {
  async create({ workflowName, apiVersion, thirdPartyReference, isComplete, hasError, errorDetails, priority, dueDate, initiatedBy, clientId, tenantId, requiredProducts }: WorkflowProps) {
    const newWorkflow = await prismaClient.workflow.create({
      data: {
        workflowName, apiVersion, thirdPartyReference, isComplete, hasError, errorDetails, priority, dueDate, initiatedBy, clientId, tenantId, requiredProducts,
      },
    });
    const newProduct = await prismaClient.product.create({
      data: { workflowId: newWorkflow.id }
    })
    return { ...newWorkflow, product: newProduct }
  }

  async list() {
    const workflows = await prismaClient.workflow.findMany({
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
            ai_recommendation_assistant: true
          }
        }
      }
    })
    return workflows
  }

  async find(id: string) {
    if (!id) {
      throw new Error('Workflow ID must be provided');
    }
    const workflow = await prismaClient.workflow.findUnique({
      where: {
        id: id,
      }, include: {
        product: {
          include: {
            identity_verification: true,
            watchlist: true,
            government_database: true,
            digital_signature_certificate: true,
            address_lookup: true,
            deceased_api: true,
            credit_score: true,
            ai_recommendation_assistant: true
          }
        }
      }
    })
    return workflow;
  }

  async delete(id: string) {
    await prismaClient.workflow.delete({
      where: {
        id: id
      }
    })
    return { message: "Deletado com sucesso" }
  }

  async update({id, workflowName, apiVersion, thirdPartyReference, isComplete, hasError, errorDetails, priority, dueDate, initiatedBy, clientId, tenantId, requiredProducts }: updateWorkflowProps) {
    const existingworkflow = await prismaClient.workflow.findUnique({
      where: { id: id }
    })

    if (!existingworkflow) {
      throw new Error('Workflow not found')
    }

    const updateWorkflow = await prismaClient.workflow.update({
      where: { id: id },
      data: {
        workflowName, apiVersion, thirdPartyReference, isComplete, hasError, errorDetails, priority, dueDate, initiatedBy, clientId, tenantId, requiredProducts
      }
    })
    return updateWorkflow
  }
}

export { WorkflowService }