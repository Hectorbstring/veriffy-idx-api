interface PhotoIDMatchRequestBody {
  idScan: string;
  idScanFrontImage: string;
  idScanBackImage: string;
  externalDatabaseRefID: string;
  minMatchLevel: number;
  workflowId: string
}

interface MatchFaceScanRequestBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
  externalDatabaseRefID: string;
  workflowId: string
}

interface IDScanRequestBody {
  idScan: string;
  idScanFrontImage: string;
  idScanBackImage: string;
  workflowId: string
}
export {
  PhotoIDMatchRequestBody,
  MatchFaceScanRequestBody,
  IDScanRequestBody,
};
