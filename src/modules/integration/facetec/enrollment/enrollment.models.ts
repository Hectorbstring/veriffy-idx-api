interface EnrollmentRequestBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
  externalDatabaseRefID: String;
  storeAsFaceVector?: Boolean;
  sessionId: string;
  workflowId: string
}

export {EnrollmentRequestBody}