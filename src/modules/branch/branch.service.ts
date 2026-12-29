import { Prisma } from "@prisma/client";
import prisma from "../../config/prisma";
import AppError from "../../errors/AppError";

const createBranch = async (payload: {
  name: string;
  address: string;
  phone?: string;
}) => {
  try {
    return await prisma.branch.create({
      data: payload,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "A branch with this name already exists");
    }

    throw error;
  }
};

const getAllBranches = async () => {
  return prisma.branch.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
};

const getSingleBranch = async (id: string) => {
  const branch = await prisma.branch.findUnique({
    where: { id },
  });

  if (!branch) {
    throw new AppError(404, "Branch not found");
  }

  return branch;
};

const updateBranch = async (
  id: string,
  payload: {
    name?: string;
    address?: string;
    phone?: string;
    isActive?: boolean;
  },
) => {
  await getSingleBranch(id);

  return prisma.branch.update({
    where: { id },
    data: payload,
  });
};

export const branchService = {
  createBranch,
  getAllBranches,
  getSingleBranch,
  updateBranch,
};
