# Verify IDX API Backend Application

## Getting Started

Follow the steps below to set up the project and run it locally.

### Prerequisites

Make sure you have the following installed:

- **Node.js** (version >= 20)
- **MongoDB** (running locally or using a cloud service)

### Instructions to Run the App

1. **Create a `.env` file** with the following information:

   ```plaintext
   DATABASE_URL="mongodb+srv://vitiliomartins2003:palavrapasse@verifyidx.lhvn8.mongodb.net/verifyidx?retryWrites=true&w=majority&appName=verifyidx"

   FACETEC_BASE_URL="https://api.facetec.com/api/v3.1/biometrics"

   FACETEC_X_DEVICE_KEY="dtjOuSYP3LYx7QdcoD065J83HNErIlN3"

   FACETEX_X_USER_AGENT_HEADER="FaceTecSDK/3.1"

   REFINITIV_API_KEY = "c8270478-c4aa-4ce6-bf41-f469d1d1e593"

   REFINITIV_API_SECRET = "GCsEnQJSr4Pf4TQTzx0LfhnvzVqTQgnONeRgREdEEwa6V6C+Y//B22zAu4wSqhIggkHsoslnIT2U5klR8IUwOA=="

   REFINITIV_BASE_URL = "https://api-worldcheck.refinitiv.com/v2"
   
   REFINITIV_GROUPID = "5jb878ha56a61j5kaz76divm2"
   ```

   ![Example of the location](./image.png)

2. **Run the nodejs app**:
   ```bash
   npm install
   npm run dev
   ```

---

## API Routes

**Base URL**: `http://localhost:3333/api/v1`

### Workflow Endpoints

1. **Create Workflow**
   - **POST** `/workflows`
   - **Request Body example**:
     ```json
     {
       "workflowName": "ZehahahaBleek",
       "apiVersion": "v3.0",
       "thirdPartyReference": "ldknoai sof a",
       "createdAt": "2024-10-17T12:00:00.000Z",
       "priority": "Low",
       "initiatedBy": "rockse@example.com",
       "clientId": "client123",
       "tenantId": "tenant456",
       "requiredProducts": [
         "identity_verification",
         "credit_score",
         "watchlist"
       ],
       "tags": []
     }
     ```

2. **Get Workflow by ID**
   - **GET** `/workflows/:workflowId`

3. **Delete Workflow**
   - **DELETE** `/workflows/:workflowId`

4. **Check Liveness**
   - **POST** `/workflows/:workflowId/verifications/products/identity-verification/liveness-check`
   - **Description**: Calls the FaceTec API. Performs a Liveness Check on the FaceScan.

5. **Enroll User**
   - **POST** `/workflows/:workflowId/verifications/products/identity-verification/enrollment`
   - **Description**: Calls the FaceTec API. Performs a Liveness Check on the FaceScan and stores the resulting 3D FaceMap in the database on success.

6. **Get enrolled user image**
   - **GET** `/workflows/:workflowId/verifications/products/identity-verification/enrollment/:externalID`
   - **Description**: Calls the FaceTec API. Retrieve an enrolled 3D FaceMap.

7. **Match Face Scans**
   - **POST** `/workflows/:workflowId/verifications/products/identity-verification/face-scan`
   - **Description**: Calls the FaceTec API. Processes a FaceScan for Liveness and Matches it against a Liveness-proven 3D FaceMap.

8. **Scan ID only**
   - **POST** `/workflows/:workflowId/verifications/products/identity-verification/id-scan`
   - **Description**: Calls the FaceTec API. Processes a FaceTec ID Scan.

9. **Photo ID Match**
   - **POST** `/workflows/:workflowId/verifications/products/identity-verification/photo-id-match`
   - **Description**: Matches face with ID; calls the FaceTec API.

10. **Screen Case**
   - **POST** `/api/v1/workflows/:workflowId/verifications/products/watchlist/cases`
   - **Description**: Send the user name and other filters in order to get information on a person.
   - **Request Body example**:

   ```json
   {
     "name": "Afonso Macacho Marceta Dhlakama",
     "gender": "MALE",
     "entityType": "INDIVIDUAL",
     "dateOfBirth": "1953-01-01",
     "placeOfBirth": "MOZ",
     "nationality": "MOZ",
     "countryOfBirth": "MOZ"
   }
   ```

11. **More details about the case**
   - **POST** `/api/v1/workflows/:workflowId/verifications/products/watchlist/cases/:worldcheckID/details`
   - **Description**: Through the referenceId, get more details about the particular case.
