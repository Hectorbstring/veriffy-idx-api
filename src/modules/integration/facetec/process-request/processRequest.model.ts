interface ProcessIDScanRequestBody {
requestBlob: string;
}

interface ProcessLivenessRequestBody{
    requestBlob: string;
}

interface ProcessWithExternalReferenceRequestBody{
    externalDatabaseRefID: string;
    requestBlob: string;

}

export{
    ProcessIDScanRequestBody,
    ProcessLivenessRequestBody,
    ProcessWithExternalReferenceRequestBody
}