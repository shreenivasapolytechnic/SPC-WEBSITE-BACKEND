import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { asyncWrapper } from "./asyncWrapper.js";

export const protect = asyncWrapper(async (req, res, next) => {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    throw Object.assign(new Error("Not authorized, no token provided"), {
      statusCode: 401,
    });
  }

  const token = authorization.split(" ")[1];

  if (!token) {
    throw Object.assign(new Error("Not authorized, no token provided"), {
      statusCode: 401,
    });
  }

  if (!process.env.JWT_SECRET) {
    throw Object.assign(
      new Error("JWT_SECRET is not defined in environment variables"),
      { statusCode: 500 }
    );
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw Object.assign(new Error("Not authorized, token failed"), {
      statusCode: 401,
    });
  }

  const userId = decoded.userId || decoded.id;
  const user = await User.findById(userId).select("-password");

  if (!user || user.role !== "admin") {
    throw Object.assign(new Error("Not authorized to access this resource"), {
      statusCode: 401,
    });
  }

  req.user = user;
  next();
});
