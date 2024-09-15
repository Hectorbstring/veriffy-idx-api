
import prismaClient from "../../prisma/index";

interface CreateProductProps {
  name: string;
  status: string;
  steps: string[];
  startedAt?: Date;
  results: string[];
  retryCount?: number;
  progress: number;
  priority: string;
  type?: string;
  errorType?: string;
  errorCode?: string;
  errorMessage?: string;
  dependsOn?: string;
  checks: string[];
  completedAt?: Date;
  workflowWorkflowId?: string; // ID do Workflow ao qual o Product está associado
}

class CreateProductService {
  async execute(data: CreateProductProps) {
    const newProduct = await prismaClient.product.create({
      data,
    });
    
    return newProduct;
  }
}

export { CreateProductService };
