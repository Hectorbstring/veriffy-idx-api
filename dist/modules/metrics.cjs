"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/modules/metrics.ts
var metrics_exports = {};
__export(metrics_exports, {
  Priority: () => Priority,
  Status: () => Status
});
module.exports = __toCommonJS(metrics_exports);
var Priority = /* @__PURE__ */ ((Priority2) => {
  Priority2["Low"] = "Low";
  Priority2["Medium"] = "Medium";
  Priority2["High"] = "High";
  return Priority2;
})(Priority || {});
var Status = /* @__PURE__ */ ((Status2) => {
  Status2["Not_started"] = "Not_started";
  Status2["Pending"] = "Pending";
  Status2["Unassigned"] = "Unassigned";
  Status2["Cancelled"] = "Cancelled";
  Status2["Completed"] = "Completed";
  return Status2;
})(Status || {});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Priority,
  Status
});
