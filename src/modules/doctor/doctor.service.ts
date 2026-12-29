import { UserRole, UserStatus } from "@prisma/client";
import prisma from "../../config/prisma";
import AppError from "../../errors/AppError";

const createDoctor = async (payload: {
  userId: string;
  branchId: string;
  specialization: string;
  qualification?: string;
  consultationFee: number;
}) => {
  // Check whether the user exists
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  // Only users with DOCTOR role can have doctor profiles
  if (user.role !== UserRole.DOCTOR) {
    throw new AppError(400, "Selected user does not have DOCTOR role");
  }

  if (user.status !== UserStatus.ACTIVE) {
    throw new AppError(400, "Doctor account is not active");
  }

  // Check whether the branch exists and is active
  const branch = await prisma.branch.findUnique({
    where: { id: payload.branchId },
  });

  if (!branch || !branch.isActive) {
    throw new AppError(404, "Active branch not found");
  }

  // Prevent duplicate doctor profiles
  const existingDoctor = await prisma.doctor.findUnique({
    where: { userId: payload.userId },
  });

  if (existingDoctor) {
    throw new AppError(409, "Doctor profile already exists");
  }

  return prisma.doctor.create({
    data: {
      userId: payload.userId,
      branchId: payload.branchId,
      specialization: payload.specialization,
      qualification: payload.qualification,
      consultationFee: payload.consultationFee,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      branch: true,
    },
  });
};

const getAllDoctors = async () => {
  return prisma.doctor.findMany({
    where: {
      isAvailable: true,
      user: {
        status: UserStatus.ACTIVE,
      },
      branch: {
        isActive: true,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      branch: {
        select: {
          id: true,
          name: true,
          address: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const getSingleDoctor = async (id: string) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      branch: true,
      schedules: true,
    },
  });

  if (!doctor) {
    throw new AppError(404, "Doctor not found");
  }

  return doctor;
};

const updateDoctor = async (
  id: string,
  payload: {
    branchId?: string;
    specialization?: string;
    qualification?: string;
    consultationFee?: number;
    isAvailable?: boolean;
  },
) => {
  const doctor = await getSingleDoctor(id);

  if (payload.branchId) {
    const branch = await prisma.branch.findUnique({
      where: { id: payload.branchId },
    });

    if (!branch || !branch.isActive) {
      throw new AppError(404, "Active branch not found");
    }
  }

  return prisma.doctor.update({
    where: { id: doctor.id },
    data: payload,
  });
};

export const doctorService = {
  createDoctor,
  getAllDoctors,
  getSingleDoctor,
  updateDoctor,
};
