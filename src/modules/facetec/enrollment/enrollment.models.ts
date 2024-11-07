interface EnrollmentRequestBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
  externalDatabaseRefID: String;
  storeAsFaceVector?: Boolean;
}

export {EnrollmentRequestBody}