"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/modules/facetec/facetec.route.ts
var facetec_route_exports = {};
__export(facetec_route_exports, {
  facetecRoutes: () => facetecRoutes
});
module.exports = __toCommonJS(facetec_route_exports);

// src/modules/facetec/liveness/livenessCheck.controller.ts
var import_axios = __toESM(require("axios"), 1);
var LivenessCheckController = class {
  async checkStatus(request, reply) {
    try {
      const response = await import_axios.default.get(
        `https://api.facetec.com/api/v3.1/biometrics/status`,
        {
          headers: {
            "X-Device-Key": "dtjOuSYP3LYx7QdcoD065J83HNErIlN3",
            "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER
          }
        }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (err) {
      const error = err;
      console.error(
        "Error fetching FaceTec status:",
        error.response?.data || error.message
      );
      throw error;
    }
  }
  async checkLiveness(request) {
    const { faceScan, auditTrailImage, lowQualityAuditTrailImage } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json"
    };
    try {
      const response = await import_axios.default.post(
        `${process.env.FACETEC_BASE_URL}/liveness-3d`,
        { faceScan, auditTrailImage, lowQualityAuditTrailImage },
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error(error);
      return error;
    }
  }
};

// src/modules/facetec/enrollment/enrollment.controller.ts
var import_axios2 = __toESM(require("axios"), 1);
var EnrollmentController = class {
  async enrollUser(request, reply) {
    const {
      faceScan,
      auditTrailImage,
      lowQualityAuditTrailImage,
      externalDatabaseRefID,
      storeAsFaceVector
    } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json"
    };
    try {
      const response = await import_axios2.default.post(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d`,
        {
          faceScan,
          auditTrailImage,
          lowQualityAuditTrailImage,
          externalDatabaseRefID,
          storeAsFaceVector
        },
        { headers }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.error(error);
      return reply.status(500).send(error);
    }
  }
  async getEnrolledUser(request, reply) {
    const { externalDatabaseRefID } = request.params;
    const { storeAsFaceVector } = request.query;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Type": "application/json"
    };
    try {
      const response = await import_axios2.default.get(
        `${process.env.FACETEC_BASE_URL}/enrollment-3d/${externalDatabaseRefID}`,
        { headers, params: { storeAsFaceVector } }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.error(error);
      return reply.status(500).send(error);
    }
  }
};

// src/modules/facetec/PhotoIDMatch/photoIDMatch.controller.ts
var import_axios3 = __toESM(require("axios"), 1);
var PhotoIDMatchController = class {
  async matchIDWithThePhoto(request, reply) {
    const {
      externalDatabaseRefID,
      idScan,
      idScanBackImage,
      idScanFrontImage,
      minMatchLevel
    } = request.body;
    const headers = {
      "X-Device-Key": process.env.FACETEC_X_DEVICE_KEY,
      "X-User-Agent": process.env.FACETEX_X_USER_AGENT_HEADER,
      "Content-Tyoe": "application/json"
    };
    try {
      const response = await import_axios3.default.post(
        `${process.env.FACETEC_BASE_URL}/match-3d-2d-idscan`,
        {
          externalDatabaseRefID,
          idScan,
          idScanBackImage,
          idScanFrontImage,
          minMatchLevel
        },
        { headers }
      );
      console.log(response.data);
      return reply.send(response.data);
    } catch (error) {
      console.log(error);
      return reply.status(500).send(error);
    }
  }
};

// src/modules/facetec/facetec.route.ts
async function facetecRoutes(fastify) {
  fastify.get(
    "/facetec-status",
    async (request, reply) => {
      return new LivenessCheckController().checkStatus(request, reply);
    }
  );
  fastify.post(
    "/liveness-check",
    async (request, reply) => {
      return new LivenessCheckController().checkLiveness(request, reply);
    }
  );
  fastify.post(
    "/enrollment",
    async (request, reply) => {
      return new EnrollmentController().enrollUser(request, reply);
    }
  );
  fastify.get(
    "/enrollment/:externalDatabaseRefID",
    async (request, reply) => {
      return new EnrollmentController().getEnrolledUser(request, reply);
    }
  );
  fastify.post(
    "/photo-id-match",
    async (request, reply) => {
      console.log("request hit");
      return new PhotoIDMatchController().matchIDWithThePhoto(request, reply);
    }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  facetecRoutes
});
