import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserStatus } from "@prisma/client";
import prisma from "../../config/prisma";
import AppError from "../../errors/AppError";

const register = async (payload: {
  name: string;
  email: string;
  password: string;
}) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 12);

  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      branchId: true,
      createdAt: true,
    },
  });

  return user;
};

const login = async (payload: { email: string; password: string }) => {
  const user = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  if (user.status !== UserStatus.ACTIVE) {
    throw new AppError(403, "Your account is blocked");
  }

  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret) {
    throw new AppError(500, "JWT secret is not configured");
  }

  const accessToken = jwt.sign(
    {
      userId: user.id,
      role: user.role,
    },
    secret,
    { expiresIn: "1d" },
  );

  const { password, ...safeUser } = user;

  return {
    accessToken,
    user: safeUser,
  };
};

const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      branchId: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return user;
};

export const authService = {
  register,
  login,
  getMe,
};
