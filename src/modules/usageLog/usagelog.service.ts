import prisma from "../../database";

interface FilterParams {
    tenantId?: string;
    workflowId?: string;
    productId?: string;
    productName?: string;
    startDate?: string;
    endDate?: string;
    operation?: string;
    result?: string;
    page?: number;
    limit?: number;
}

export async function getUsageLogs(filters: FilterParams) {
    const {
        tenantId,
        workflowId,
        productId,
        productName,
        startDate,
        endDate,
        operation,
        result,
        page = 1,
        limit = 50
    } = filters;

    const where: any = {};
    
    if (tenantId) where.tenantId = tenantId;
    if (workflowId) where.workflowId = workflowId;
    if (productId) where.productId = productId;
    if (productName) where.productName = productName;
    if (operation) where.operation = operation;
    if (result) where.result = result;
    
    if (startDate || endDate) {
        where.usedAt = {};
        if (startDate) where.usedAt.gte = new Date(startDate);
        if (endDate) where.usedAt.lte = new Date(endDate);
    }
    console.log("testing...");
    const skip = (page - 1) * limit;

    return prisma.tenantProductUsageLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { usedAt: 'desc' }
    });
}