import * as z from "zod";

export interface IdentityVerificationProps {
  verificationId: string;
  facetecData: string;
}

const faceScanSecurityChecksSchema = z.object({
  auditTrailVerificationCheckSucceeded: z.boolean(),
  faceScanLivenessCheckSucceeded: z.boolean(),
  replayCheckSucceeded: z.boolean(),
  sessionTokenCheckSucceeded: z.boolean(),
});

const livenessSchema = z.object({
    date: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: "date must be a valid date string",
    }),
    faceScanSecurityChecks: faceScanSecurityChecksSchema,
    scanResultBlob: z.string(),
    success: z.boolean(),
    wasProcessed: z.boolean(),
    auditTrailImage: z.string(),
});

const idScanDataSchema = z.object({
    didCompleteIDScanWithUnexpectedMedia: z.boolean(),
    didCompleteIDScanWithoutMatchingOCRTemplate: z.boolean(),
    didMatchIDScanToOCRTemplate: z.boolean(),
    digitalIDSpoofStatusEnumInt: z.number(),
    externalDatabaseRefID: z.string(),
    documentData: z.string(),
    scannedIDPhotoFaceFoundWithMinimumQuality: z.boolean(),
    extractedNFCImage: z.string(),
    extractedTextBase64JSON: z.null(),
    faceOnDocumentStatusEnumInt: z.number(),
    fullIDStatusEnumInt: z.number(),
    idScanAgeEstimateGroupEnumInt: z.number(),
    idScanAgeEstimateGroupV2EnumInt: z.number(),
    idScanAgeV2GroupEnumInt: z.number(),
    idScanSecurityChecks: z.object({
      frontAuditTrailVerificationCheckSucceeded: z.boolean(),
      replayCheckSucceeded: z.boolean(),
      sessionTokenCheckSucceeded: z.boolean(),
    }),
    isCompletelyDone: z.boolean(),
    isIDScanIncomplete: z.boolean(),
    isReadyForUserConfirmation: z.boolean(),
    mrzStatusEnumInt: z.number(),
    nfcAuthenticationStatusEnumInt: z.number(),
    nfcStatusEnumInt: z.number(),
    ocrResults: z.string(),
    photoIDFaceCrop: z.string(),
    photoIDBackCrop: z.string(),
    photoIDFrontCrop: z.string(),
    photoIDNextStepEnumInt: z.number(),
    photoIDPrimarySignatureCrop:z.string(),
    photoIDSecondarySignatureCrop:z.string(),
    photoIDTamperingEvidenceBackImage:z.string(),
    photoIDTamperingEvidenceFrontImage:z.string(),
    scanResultBlob:z.string(),
    success: z.boolean(),
    textOnDocumentStatusEnumInt: z.number(),
    unexpectedMediaEncounteredAtLeastOnce: z.boolean(),
    wasProcessed: z.boolean(),
    watermarkAndHologramStatusEnumInt: z.number(),
});

const enrollmentSchema = z.object({
  enrollment: z.object({
    externalDatabaseRefID: z.string(),
    faceScanSecurityChecks: faceScanSecurityChecksSchema,
    scanResultBlob: z.string(),
    success: z.boolean(),
    wasProcessed: z.boolean(),
    auditTrailImage: z.string(),
  }),
});



type Liveness = z.infer<typeof livenessSchema>;
type IDScanOnly = z.infer<typeof idScanDataSchema>;
type Enrollment = z.infer<typeof enrollmentSchema>;

export { IDScanOnly, Liveness, Enrollment };
