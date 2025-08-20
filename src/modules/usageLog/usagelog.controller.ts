import { FastifyRequest } from 'fastify';
import { getUsageLogs } from './usagelog.service';

interface QueryParams {
    tenantId?: string;
    workflowId?: string;
    productId?: string;
    productName?: string;
    startDate?: string;
    endDate?: string;
    operation?: string;
    result?: string;
    page?: string;
    limit?: string;
}

export async function getUsageLogsController(request: FastifyRequest<{ Querystring: QueryParams }>) {
    return getUsageLogs(request.query);
}