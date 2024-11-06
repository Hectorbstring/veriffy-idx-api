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

// src/modules/workflow/workflow.models.ts
var workflow_models_exports = {};
__export(workflow_models_exports, {
  Workflow: () => Workflow
});
module.exports = __toCommonJS(workflow_models_exports);

// src/modules/metrics.ts
var Priority = /* @__PURE__ */ ((Priority2) => {
  Priority2["Low"] = "Low";
  Priority2["Medium"] = "Medium";
  Priority2["High"] = "High";
  return Priority2;
})(Priority || {});

// src/modules/workflow/workflow.models.ts
var Workflow = class {
  constructor(props) {
    this.workflowName = props.workflowName;
    this.apiVersion = props.apiVersion;
    this.thirdPartyReference = props.thirdPartyReference;
    this.isComplete = props.isComplete;
    this.hasError = props.hasError;
    this.errorDetails = props.errorDetails;
    this.createdAt = /* @__PURE__ */ new Date();
    this.updatedAt = void 0;
    this.priority = props.priority;
    this.dueDate = props.dueDate;
    this.initiatedBy = props.initiatedBy;
    this.clientId = props.clientId;
    this.tenantId = props.tenantId;
    this.requiredProducts = props.requiredProducts;
    this.auditTrail = props.auditTrail;
    this.notification = props.notification;
    this.comment = props.comment;
    this.tags = props.tags;
  }
  set $priority(value) {
    if (!Object.values(Priority).includes(value)) {
      throw new Error(
        `Invalid priority value: ${value}. Allowed values are Low, Medium, High.`
      );
    }
    this.priority = value;
  }
  get $workflowName() {
    return this.workflowName;
  }
  get $apiVersion() {
    return this.apiVersion;
  }
  get $thirdPartyReference() {
    return this.thirdPartyReference;
  }
  get $isComplete() {
    return this.isComplete;
  }
  get $hasError() {
    return this.hasError;
  }
  get $errorDetails() {
    return this.errorDetails;
  }
  get $createdAt() {
    return this.createdAt;
  }
  get $priority() {
    return this.priority;
  }
  get $dueDate() {
    return this.dueDate;
  }
  get $initiatedBy() {
    return this.initiatedBy;
  }
  get $clientId() {
    return this.clientId;
  }
  get $tenantId() {
    return this.tenantId;
  }
  get $requiredProducts() {
    return this.requiredProducts;
  }
  // public get $product(): Product {
  // 	return this.product;
  // }
  get $auditTrail() {
    return this.auditTrail;
  }
  get $notification() {
    return this.notification;
  }
  get $tags() {
    return this.tags;
  }
  get $comment() {
    return this.comment;
  }
  set $workflowName(value) {
    this.workflowName = value;
  }
  set $thirdPartyReference(value) {
    this.thirdPartyReference = value;
  }
  set $isComplete(value) {
    this.isComplete = value;
  }
  set $hasError(value) {
    this.hasError = value;
  }
  set $errorDetails(value) {
    this.errorDetails = value;
  }
  set $updatedAt(value) {
    this.updatedAt = value;
  }
  set $dueDate(value) {
    this.dueDate = value;
  }
  set $requiredProducts(value) {
    this.requiredProducts = value;
  }
  // public set $product(value: Product) {
  // 	this.product = value;
  // }
  set $auditTrail(value) {
    this.auditTrail.push(value);
  }
  set $notification(value) {
    this.notification.push(value);
  }
  set $comment(value) {
    this.comment.push(value);
  }
  set $tags(value) {
    this.tags.push(value);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Workflow
});
