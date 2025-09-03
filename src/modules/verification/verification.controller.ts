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

    // Always force context tenantId
    const body = { ...request.body };
    const workflowId = "68aef53b0d10efba5539759b";
    
    if (!workflowId) {
      return reply.status(400).send({ message: "Missing workflowId in request body." });
    }
    
    try {
      // const validatedData = verificationSchema.create.parse(body);
      const verification = await this.verificationService.generateVerification(body);

      // Publish workflow result with proper error handling
      // try {
      //   workflowResults.publishWorkflow(workflowId, {
      //     id: workflowId,
      //     status: "Verification Created.",
      //     details: `A new Verification has been created.\nverificationId: ${verification.verificationId}`,
      //     timestamp: new Date(),
      //   });
      //   logger.info('Workflow result published successfully', { workflowId, verificationId: verification.verificationId });
      // } catch (publishError) {
      //   logger.warn('Failed to publish workflow result, continuing without publishing', { 
      //     workflowId, 
      //     error: publishError.message,
      //     verificationId: verification.verificationId 
      //   });
      //   // Don't fail the request if publishing fails
      // }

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

      // Show zod validation issues if present
      const issues = err.errors || [{ message: err.message }];

      // Attempt to publish failure with error handling
      try {
        workflowResults.publishWorkflow(workflowId, {
          id: workflowId,
          status: "Verification Failed.",
          details: `Failed to create a new Verification: ${err.message}`,
          timestamp: new Date(),
        });
      } catch (publishError) {
        logger.warn('Failed to publish workflow failure result', { 
          workflowId, 
          error: publishError.message 
        });
      }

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
          if (result?.enrollment?.auditTrailImage) return result.enrollment.auditTrailImage;
          if (result?.liveness?.auditTrailImage) return result.liveness.auditTrailImage;
          if (result?.idscanOnly?.auditTrailImage) return result.idscanOnly.auditTrailImage;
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
          if (res?.idscanOnly?.documentData) {
            const docData = JSON.parse(res.idscanOnly.documentData);
            return docData.userConfirmedValues?.groups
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

    // ⬇️ Filtering logic: only include verifications with at least fullname or image
    const shouldIncludeVerification = (v: any): boolean => {
      const fullname = extractFullName(v.identity_verification?.results ?? []);
      const auditTrailImage = extractAuditTrailImage(v);
      return fullname !== null || auditTrailImage !== null;
    };

    // ⬇️ Filtered and paginated result
    const filtered = allVerifications.filter(shouldIncludeVerification);
    const paginated = filtered.slice(skip, skip + limitNumber);

    // Complete response
    if (responseType === 'complete') {
      return reply.send({
        data: paginated,
        meta: {
          page: pageNumber,
          limit: limitNumber,
          total: filtered.length,
          totalPages: Math.ceil(filtered.length / limitNumber),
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
