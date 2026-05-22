import { asyncWrapper } from "../middleware/asyncWrapper.js";
import { login } from "../services/authService.js";

/**
 * @desc    Admin Login
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginAdmin = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw Object.assign(new Error("Please provide email and password"), {
      statusCode: 400,
    });
  }

  const { token, userId, user } = await login(email, password);

  res.status(200).json({
    success: true,
    token,
    userId,
    user,
  });
});
