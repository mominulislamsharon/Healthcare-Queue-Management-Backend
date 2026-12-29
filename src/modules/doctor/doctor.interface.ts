export interface ICreateDoctor {
  userId: string;
  branchId: string;
  specialization: string;
  qualification?: string;
  consultationFee: number;
}

export interface IUpdateDoctor {
  branchId?: string;
  specialization?: string;
  qualification?: string;
  consultationFee?: number;
  isAvailable?: boolean;
}
