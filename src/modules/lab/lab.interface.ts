import { LabOrderStatus } from "@prisma/client";

export interface ICreateLabTest {
  name: string;
  code: string;
  description?: string;
  price: number;
  branchId: string;
}

export interface ICreateLabOrder {
  patientId: string;
  branchId: string;
  appointmentId?: string;
  testIds: string[];
}

export interface IUpdateLabOrderStatus {
  status: LabOrderStatus;
}

export interface ICreateLabReport {
  orderItemId: string;
  result: string;
  remarks?: string;
  reportUrl?: string;
}
