import {
  AuditTrail,
  Comment,
  Notification,
  // Product
} from "@prisma/client";
import { Priority } from "../metrics";

interface WorkflowProps {
  comment: {
    id: string;
    user: string;
    comment: string;
    timestamp: Date;
    workflowId: string;
  }[];
  notification: {
    id: string;
    type: string;
    sentAt: Date;
    message: string;
    workflowId: string | null;
  }[];
  auditTrail: {
    id: string;
    action: string;
    by: string;
    timestamp: Date;
    from: string | null;
    to: string | null;
    workflowId: string | null;
  }[];
  product: { id: string; workflowId: string };
  workflowName: string;
  apiVersion: string;
  thirdPartyReference: string;
  isComplete: boolean;
  hasError: boolean;
  errorDetails: string;
  createdAt: Date;
  updatedAt: Date;
  priority: Priority;
  dueDate: Date;
  initiatedBy: string;
  clientId: string;
  tenantId: string;
  requiredProducts: string[];
  tags: string[];
}

class Workflow {
  private workflowName: string;
  private apiVersion: string;
  private thirdPartyReference: string;
  private isComplete: boolean;
  private hasError: boolean;
  private errorDetails: string;
  private createdAt: Date;
  private updatedAt: Date | undefined;
  private priority: Priority;
  private dueDate: Date;
  private initiatedBy: string;
  private clientId: string;
  private tenantId: string;
  private requiredProducts: string[];
  //   private product: Product;
  private auditTrail: AuditTrail[];
  private notification: Notification[];
  private comment: Comment[];
  private tags: string[];

  constructor(props: WorkflowProps) {
    this.workflowName = props.workflowName;
    this.apiVersion = props.apiVersion;
    this.thirdPartyReference = props.thirdPartyReference;
    this.isComplete = props.isComplete;
    this.hasError = props.hasError;
    this.errorDetails = props.errorDetails;
    this.createdAt = new Date();
    this.updatedAt = undefined;
    this.priority = props.priority;
    this.dueDate = props.dueDate;
    this.initiatedBy = props.initiatedBy;
    this.clientId = props.clientId;
    this.tenantId = props.tenantId;
    this.requiredProducts = props.requiredProducts;
    // this.product = props.product;
    this.auditTrail = props.auditTrail;
    this.notification = props.notification;
    this.comment = props.comment;
    this.tags = props.tags;
  }

  public set $priority(value: Priority) {
    if (!Object.values(Priority).includes(value)) {
      throw new Error(
        `Invalid priority value: ${value}. Allowed values are Low, Medium, High.`
      );
    }
    this.priority = value;
  }

  public get $workflowName(): string {
    return this.workflowName;
  }

  public get $apiVersion(): string {
    return this.apiVersion;
  }

  public get $thirdPartyReference(): string {
    return this.thirdPartyReference;
  }

  public get $isComplete(): boolean {
    return this.isComplete;
  }

  public get $hasError(): boolean {
    return this.hasError;
  }

  public get $errorDetails(): string {
    return this.errorDetails;
  }

  public get $createdAt(): Date {
    return this.createdAt;
  }

  public get $priority(): Priority {
    return this.priority;
  }

  public get $dueDate(): Date {
    return this.dueDate;
  }

  public get $initiatedBy(): string {
    return this.initiatedBy;
  }

  public get $clientId(): string {
    return this.clientId;
  }

  public get $tenantId(): string {
    return this.tenantId;
  }

  public get $requiredProducts(): string[] {
    return this.requiredProducts;
  }

  // public get $product(): Product {
  // 	return this.product;
  // }

  public get $auditTrail(): AuditTrail[] {
    return this.auditTrail;
  }

  public get $notification(): Notification[] {
    return this.notification;
  }

  public get $tags(): string[] {
    return this.tags;
  }

  public get $comment(): Comment[] {
    return this.comment;
  }

  public set $workflowName(value: string) {
    this.workflowName = value;
  }

  public set $thirdPartyReference(value: string) {
    this.thirdPartyReference = value;
  }

  public set $isComplete(value: boolean) {
    this.isComplete = value;
  }

  public set $hasError(value: boolean) {
    this.hasError = value;
  }

  public set $errorDetails(value: string) {
    this.errorDetails = value;
  }

  public set $updatedAt(value: Date) {
    this.updatedAt = value;
  }

  public set $dueDate(value: Date) {
    this.dueDate = value;
  }

  public set $requiredProducts(value: string[]) {
    this.requiredProducts = value;
  }

  // public set $product(value: Product) {
  // 	this.product = value;
  // }

  public set $auditTrail(value: AuditTrail) {
    this.auditTrail.push(value);
  }

  public set $notification(value: Notification) {
    this.notification.push(value);
  }

  public set $comment(value: Comment) {
    this.comment.push(value);
  }

  public set $tags(value: string) {
    this.tags.push(value);
  }
}

export { WorkflowProps, Workflow };
