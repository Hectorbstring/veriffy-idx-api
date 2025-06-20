export type Message = {
  id: string
  status: string 
  details: string
  timestamp: Date
}

type Subscriber = (message: Message) => void;

class VerificationPubSub {
  private channels: Record<string, Subscriber[]> = {};

  subscribeVerification(verificationId: string, subscriber: Subscriber) {
    if (!this.channels[verificationId]) {
      this.channels[verificationId] = [];
    }

    this.channels[verificationId].push(subscriber);
  }

  publishVerification(verificationId: string, message: Message) {
    console.log("enter in publish")
    if (!this.channels[verificationId]) {
      console.log("publish ID doesnt exist")
      return;
    }

    for (const subscriber of this.channels[verificationId]) {
      console.log("data published")
      subscriber(message);
    }
  }
}

class WorkflowPubSub {
  private channels: Record<string, Subscriber[]> = {};

  subscribeWorkflow(workflowId: string, subscriber: Subscriber) {
    if (!this.channels[workflowId]) {
      this.channels[workflowId] = [];
    }

    this.channels[workflowId].push(subscriber);
  }

  publishWorkflow(workflowId: string, message: Message) {
    console.log("enter in publish")
    if (!this.channels[workflowId]) {
      console.log("publish ID doesnt exist")
      return;
    }

    for (const subscriber of this.channels[workflowId]) {
      console.log("data published")
      subscriber(message);
    }
  }
}

export const verificationResults = new VerificationPubSub();
export const workflowResults = new WorkflowPubSub();