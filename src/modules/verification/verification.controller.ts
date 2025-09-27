import { FastifyReply, FastifyRequest } from "fastify";
import { verificationSchema } from "./verification.model";
import { VerificationService } from "./verification.service";
import { workflowResults } from "./websocket/verification-pub-sub";
import logger from "../../utils/logger";

class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  async createVerificationHandler(request: FastifyRequest, reply: FastifyReply, isAuthenticated: any) {
    if (!request.body) {
      return reply.status(400).send({ message: "Body data is required." });
    }

    const body = { ...request.body };
    const workflowId = body.workflowId; // Use from request body, not hardcoded
    
    if (!workflowId) {
      return reply.status(400).send({ message: "Missing workflowId in request body." });
    }
    
    try {
      // Add tenantId from authentication context
      const tenantId = body.tenantId;
      if (!tenantId) {
        return reply.status(400).send({ message: "Tenant ID is required." });
      }

      // Add tenantId to the data
      const verificationData = {
        ...body,
        tenantId
      };

      const verification = await this.verificationService.generateVerification(verificationData);

      logger.info('Verification created successfully', { 
        verificationId: verification.verificationId, 
        workflowId 
      });
      
      return reply.status(201).send(verification);
      
    } catch (err: any) {
      logger.error('Failed to create verification', { 
        error: err.message, 
        workflowId,
        stack: err.stack 
      });

      const issues = err.errors || [{ message: err.message }];
      return reply.status(400).send({ errors: issues });
    }
  }
  async getVerificationHandler(request: FastifyRequest<{ Params: { verificationId: string } }>, reply: FastifyReply, isAuthenticated: any) {
    try {
      const { verificationId } = request.params as { verificationId: string };
      const tenantId = isAuthenticated.tenantId;

      if (!verificationId) {
        return reply.status(400).send({ message: "Missing verificationId parameter." });
      }
      const verification = await this.verificationService.findById({ verificationId, tenantId });
      return reply.status(200).send(verification);
    } catch (error) {
      return reply.status(404).send({ message: "Verification was not found!" });
    }
  }

  async getVerificationsHandler(
  request: FastifyRequest,
  reply: FastifyReply,
  isAuthenticated: any
) {
  try {
    const {
      verificationId,
      workflowId,
      thirdPartyReference,
      isComplete,
      hasError,
      initiatedBy,
      priority,
      attempts,
      dueDate,
      page = "1",
      limit = "20",
      sortBy = "dueDate:desc",
      responseType = "summary"
    } = request.query as any;

    // Pagination calculation
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNumber - 1) * limitNumber;

    // Process sort options
    const [sortField, sortDirection] = sortBy.split(':');
    const validSortFields = ['dueDate', 'priority', 'verificationId', 'workflowId'];
    const validatedField = validSortFields.includes(sortField) ? sortField : 'dueDate';
    const validatedDirection = sortDirection === 'asc' ? 'asc' : 'desc';

    const sortOptions: Record<string, 'asc' | 'desc'> = {
      [validatedField]: validatedDirection
    };

    // Build filters
    const filters: any = {};
    if (verificationId) filters.verificationId = verificationId;
    if (workflowId) filters.workflowId = workflowId;
    if (thirdPartyReference) filters.thirdPartyReference = thirdPartyReference;
    if (isComplete !== undefined) filters.isComplete = isComplete === "true";
    if (hasError !== undefined) filters.hasError = hasError === "true";
    if (initiatedBy) filters.initiatedBy = initiatedBy;
    if (priority) filters.priority = priority;
    if (attempts !== undefined) filters.attempts = parseInt(attempts, 10);
    if (dueDate) filters.dueDate = new Date(dueDate);

    logger.info({
      filters,
      pagination: { page: pageNumber, limit: limitNumber },
      sort: sortOptions,
      responseType
    }, "Fetching verifications");

    // ⬇️ Fetch all verifications matching filters and sorting
    const allVerifications = await this.verificationService.listVerificationsPerWorkflow(
      filters,
      sortOptions
    );

    // ⬇️ Helper function to extract auditTrailImage
    const extractAuditTrailImage = (verification: any): string | null => {
      try {
        const results = verification.identity_verification?.results ?? [];
        for (const result of results) {
          if (result?.photoIdMatch?.enrollment3d?.result?.auditTrailImage) return result.enrollment.auditTrailImage;
          // if (result?.liveness?.auditTrailImage) return result.liveness.auditTrailImage;
          // if (result?.idscanOnly?.auditTrailImage) return result.idscanOnly.auditTrailImage;
        }
        return null;
      } catch (err) {
        logger.error({ err }, "Error extracting auditTrailImage");
        return null;
      }
    };

    // ⬇️ Helper function to extract fullName
    const extractFullName = (results: any[]): string | null => {
      if (!Array.isArray(results)) return null;
      try {
        for (const res of results) {
          if (res?.photoIdMatch?.match3d2dIdscan?.documentData) {
            const docData = JSON.parse(res.idscanOnly.documentData);
          return docData.scannedValues?.groups
  ?.find((g: any) => g.groupKey === "userInfo")?.fields
  ?.find((f: any) => f.fieldKey === "fullName")?.value || null;

          }
        }
        return null;
      } catch (err) {
        logger.error({ err }, "Error extracting fullName");
        return null;
      }
    };

    // ⬇ Filtering logic: only include verifications with at least fullname or image
    const shouldIncludeVerification = (v: any): boolean => {
      const fullname = extractFullName(v.identity_verification?.results ?? []);
      const auditTrailImage = extractAuditTrailImage(v);
      return fullname !== null || auditTrailImage !== null;
    };

    // ⬇ Filtered and paginated result
    const filtered = allVerifications.filter(shouldIncludeVerification);
    const paginated = filtered.slice(skip, skip + limitNumber);

    // Complete response
    if (responseType === 'complete') {
      return reply.send({
        data: allVerifications.slice(skip, skip + limitNumber),
        meta: {
          page: pageNumber,
          limit: limitNumber,
          total: filtered.length,
          totalPages: Math.ceil(allVerifications.length / limitNumber),
          sort: `${validatedField}:${validatedDirection}`,
          responseType,
        },
      });
    }

    // Summary response
    const mapped = paginated.map((v: any) => ({
      verificationId: v.verificationId,
      fullname: extractFullName(v.identity_verification?.results ?? []),
      status: v.identity_verification?.status ?? null,
      auditTrailImage: extractAuditTrailImage(v)
    }));

    return reply.send({
      data: mapped,
      meta: {
        page: pageNumber,
        limit: limitNumber,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limitNumber),
        sort: `${validatedField}:${validatedDirection}`,
        responseType,
      },
    });
  } catch (err) {
    logger.error({ err }, "Failed to get verifications");
    return reply.status(500).send({ error: "Internal server error" });
  }
}



}

export { VerificationController };
