type Message = {message: string }
type Subscriber = (message: Message) => void;

class VerificationPubSub {
  private channels: Record<string, Subscriber[]> = {};

  subscribe(verificationId: string, subscriber: Subscriber) {
    if (!this.channels[verificationId]) {
      this.channels[verificationId] = [];
    }

    this.channels[verificationId].push(subscriber);
  }

  publish(verificationId: string, message: Message) {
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

export const verificationResults = new VerificationPubSub();