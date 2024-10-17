Here's the updated document with the `/api/v1` included in the base URL section:

---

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

# **Bellow here are not yet working**

4. **Check Liveness**
   - **POST** `/workflows/:workflowId/verifications/products/identity_verification/liveness_check`
   - **Description**: Calls the FaceTec API.

5. **Enroll User**
   - **POST** `/workflows/:workflowId/verifications/products/identity_verification/enrollment`
   - **Description**: Calls the FaceTec API.

6. **Photo ID Match**
   - **POST** `/workflows/:workflowId/verifications/products/identity_verification/photo_id_match`
   - **Description**: Matches face with ID; calls the FaceTec API.