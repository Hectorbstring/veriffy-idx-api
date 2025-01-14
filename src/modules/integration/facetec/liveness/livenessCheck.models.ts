interface LivenessRequestBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
  workflowId: string
}

interface LivenessResponseBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
}
export { LivenessRequestBody, LivenessResponseBody };
