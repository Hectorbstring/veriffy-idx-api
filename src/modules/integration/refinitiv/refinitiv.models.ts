interface ScreeningCaseRequest {
  verificationId: string;
  name: string;
  gender?: string;
  // entityType: string;
  placeOfBirth?: string;
  dateOfBirth?: string;
  nationality?: string;
  countryOfBirth?: string;
}

export { ScreeningCaseRequest };
