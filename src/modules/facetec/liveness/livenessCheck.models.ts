interface LivenessRequestBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
  verificationId: string;
}

interface LivenessResponseBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
  verificationId: string;
}
export { LivenessRequestBody, LivenessResponseBody };
