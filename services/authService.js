import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const buildTokenPayload = (user) => ({
  userId: user._id.toString(),
  role: user.role,
});

export const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw Object.assign(
      new Error("JWT_SECRET is not defined in environment variables"),
      { statusCode: 500 }
    );
  }

  return jwt.sign(buildTokenPayload(user), process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

export const login = async (email, password) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  return {
    token: generateToken(user),
    userId: user._id.toString(),
    user: {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
