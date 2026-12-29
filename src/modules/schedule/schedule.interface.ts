import { WeekDay } from "@prisma/client";

export interface ICreateSchedule {
  doctorId: string;
  dayOfWeek: WeekDay;
  startTime: string;
  endTime: string;
  slotDuration: number;
}

export interface IUpdateSchedule {
  dayOfWeek?: WeekDay;
  startTime?: string;
  endTime?: string;
  slotDuration?: number;
  isActive?: boolean;
}
