interface PhotoIDMatchRequestBody {
  idScan: string;
  idScanFrontImage: string;
  idScanBackImage: string;
  externalDatabaseRefID: string;
  minMatchLevel: number;
}

export {PhotoIDMatchRequestBody}