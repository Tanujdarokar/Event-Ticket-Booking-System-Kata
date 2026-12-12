export interface BookingSummary {
  _id: string;
  tickets: number;
  totalPrice: number;
  status: "confirmed" | "cancelled";
  bookedAt: string;
  event: {
    name: string;
    venue: string;
    dateTime: string;
  };
}
