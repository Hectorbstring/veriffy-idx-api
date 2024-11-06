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

// src/modules/facetec/liveness/livenessCheck.controller.ts
var livenessCheck_controller_exports = {};
__export(livenessCheck_controller_exports, {
  LivenessCheckController: () => LivenessCheckController
});
module.exports = __toCommonJS(livenessCheck_controller_exports);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LivenessCheckController
});
