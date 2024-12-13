interface PhotoIDMatchRequestBody {
  idScan: string;
  idScanFrontImage: string;
  idScanBackImage: string;
  externalDatabaseRefID: string;
  minMatchLevel: number;
}

interface MatchFaceScanRequestBody {
  faceScan: string;
  auditTrailImage: string;
  lowQualityAuditTrailImage: string;
  externalDatabaseRefID: string;
}

interface IDScanRequestBody {
  idScan: string;
  idScanFrontImage: string;
  idScanBackImage: string;
}
export {
  PhotoIDMatchRequestBody,
  MatchFaceScanRequestBody,
  IDScanRequestBody,
};
