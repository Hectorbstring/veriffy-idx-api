interface PhotoIDMatchRequestBody {
  idScan: string;
  idScanFrontImage: string;
  idScanBackImage: string;
  externalDatabaseRefID: string;
  minMatchLevel: number;
  sessionId: string;
  workflowId: string
}

interface MatchFaceScanRequestBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
  externalDatabaseRefID: string;
  sessionId: string;
  workflowId: string
}

interface IDScanRequestBody {
  idScan: string;
  idScanFrontImage: string;
  idScanBackImage: string;
  sessionId: string;
  workflowId: string
}
export {
  PhotoIDMatchRequestBody,
  MatchFaceScanRequestBody,
  IDScanRequestBody,
};
