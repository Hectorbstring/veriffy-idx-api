import { FastifyRequest, FastifyReply } from "fastify";
import { IdentityVerificationService } from "./identityVerification.service";
import { LivenessCheckController } from "../../integration/facetec/liveness/livenessCheck.controller";
import { LivenessRequestBody } from "../../integration/facetec/liveness/livenessCheck.models";
import { EnrollmentController } from "../../integration/facetec/enrollment/enrollment.controller";
import { EnrollmentRequestBody } from "../../integration/facetec/enrollment/enrollment.models";
import {
  IDScanRequestBody,
  MatchFaceScanRequestBody,
  PhotoIDMatchRequestBody,
} from "../../integration/facetec/PhotoIDMatch/photoIDMatch.models";
import { PhotoIDMatchController } from "../../integration/facetec/PhotoIDMatch/photoIDMatch.controller";
import { AxiosResponse } from "axios";
import { WorkflowService } from "../../workflow/workflow.service";

class IdentityVerificationController {
  private identityVerificationService: IdentityVerificationService;
  private livenessCheckController: LivenessCheckController;
  private enrollmentController: EnrollmentController;
  private photoIDMatchController: PhotoIDMatchController;
  private workflowService: WorkflowService;

  constructor(
    identityVerificationService: IdentityVerificationService,
    livenessCheckController: LivenessCheckController,
    enrollmentController: EnrollmentController,
    photoIDMatchController: PhotoIDMatchController,
    workflowService: WorkflowService
  ) {
    this.identityVerificationService = identityVerificationService;
    this.livenessCheckController = livenessCheckController;
    this.enrollmentController = enrollmentController;
    this.photoIDMatchController = photoIDMatchController;
    this.workflowService = workflowService;
  }

  async checkLiveness(
    request: FastifyRequest<{ Body: LivenessRequestBody }>,
    reply: FastifyReply
  ) {
    try {
      const response: AxiosResponse =
        await this.livenessCheckController.checkLiveness(request);

      const data = response.data;

      const { verificationId } = request.params as { verificationId: string };

      await this.identityVerificationService.updateVerification({
        verificationId,
        facetecData: JSON.stringify(data),
      });

      console.log({ identityVerificationHeaders: response.headers });

      return reply.status(201).send(data);
    } catch (err: any) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async enrollUser(
    request: FastifyRequest<{ Body: EnrollmentRequestBody }>,
    reply: FastifyReply
  ) {
    try {
      const response: AxiosResponse =
        await this.enrollmentController.enrollUser(request, reply);

      const data = response.data;

      // const { workflowId } = request.params as { workflowId: string };
      const { verificationId } = request.params as { verificationId: string };


      await this.identityVerificationService.updateVerification({
        // workflowId,
        verificationId,
        facetecData: JSON.stringify(response.data),
      });

      return reply.status(201).send(data);
    } catch (err: any) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async getEnrolledUser(
    request: FastifyRequest<{
      Params: { externalDatabaseRefID: string; workflowId: string };
      Querystring: { storeAsFaceVector?: boolean };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { workflowId } = request.params as { workflowId: string };
      await this.workflowService.findById(workflowId);

      const response: AxiosResponse =
        await this.enrollmentController.getEnrolledUser(request, reply);

      return reply.status(200).send(response.data);
    } catch (err) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async matchIDWithThePhoto(
    request: FastifyRequest<{ Body: PhotoIDMatchRequestBody }>,
    reply: FastifyReply
  ) {
    try {
      const response: AxiosResponse =
        await this.photoIDMatchController.matchIDWithThePhoto(request, reply);

      const data = response.data;

      // const { workflowId } = request.params as { workflowId: string };
      const { verificationId } = request.params as { verificationId: string };


      await this.identityVerificationService.updateVerification({
        // workflowId,
        verificationId,
        facetecData: JSON.stringify(data),
      });

      return reply.status(201).send(data);
    } catch (err: any) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }

  async postMatchFaceScans(
    request: FastifyRequest<{ Body: MatchFaceScanRequestBody}>,
    reply: FastifyReply
  ) {
    try {
      const response: AxiosResponse =
        await this.photoIDMatchController.matchFaceScans(request, reply);

      const data = response.data;

      // const { workflowId } = request.params as { workflowId: string };
      const { verificationId } = request.params as { verificationId: string };


      await this.identityVerificationService.updateVerification({
        // workflowId,
        verificationId,
        facetecData: JSON.stringify(data),
      });

      return reply.status(201).send(data);
    } catch (err: any) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }
  
  async postIDScanOnly(
    request: FastifyRequest<{ Body: IDScanRequestBody}>,
    reply: FastifyReply
  ) {
    try {
      const response: AxiosResponse =
        await this.photoIDMatchController.scanIDOnly(request, reply);

      const data = response.data;

      // const { workflowId } = request.params as { workflowId: string };
      const { verificationId } = request.params as { verificationId: string };

      await this.identityVerificationService.updateVerification({
        // workflowId,
        verificationId,
        facetecData: JSON.stringify(data),
      });

      return reply.status(201).send(data);
    } catch (err: any) {
      const error = err as any;
      console.error(error);
      return (
        reply.status(400).send(error.response?.message) ||
        reply.status(400).send(error.data)
      );
    }
  }
}
export { IdentityVerificationController };
