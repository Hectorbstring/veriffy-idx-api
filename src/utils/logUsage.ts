import { PrismaClient } from '@prisma/client';
// import prismaClient from '../database';

const prisma = new PrismaClient();

export default async function logUsage({
  tenantId,
  productName,
  productId,
  workflowId,
  verificationId,
  usedBy,
  operation,
  quantity = 1,
  result,
  thirdPartyReference,
  meta
}: {
    productName: string;
  tenantId: string;
  productId?: string;
  workflowId?: string;
  verificationId?: string;
  usedBy?: string;
  operation: string;
  quantity?: number;
  result?: string;
  thirdPartyReference?: string;
  meta?: any;
}) {
  return await prisma.tenantProductUsageLog.create({
    data: {
      tenantId,
      productName,
      productId,
      workflowId,
      verificationId,
      usedAt: new Date(),
      usedBy,
      operation,
      quantity,
      result,
      thirdPartyReference,
      meta
    }
  });
}