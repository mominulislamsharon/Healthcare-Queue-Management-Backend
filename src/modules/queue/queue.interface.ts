import { QueueStatus } from "@prisma/client";

export interface ICheckIn {
  appointmentId: string;
}

export interface IUpdateQueueStatus {
  status: QueueStatus;
}
