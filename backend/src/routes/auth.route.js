import { Router } from "express";
import { register, login, getMe, refresh, forgotPassword, resetPassword } from "../controllers/auth.controller.js";
import { listRequests, issueCode } from "../controllers/recovery.controller.js";
import { adminOnly, protectRoute, refreshAuth } from "../middleware/auth.middleware.js";
import { authLimiter, passwordResetLimiter, passwordSubmitLimiter } from "../middleware/security.middleware.js";

const router = Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", protectRoute, getMe);
router.get("/refresh", refreshAuth, refresh);
router.post("/forgot-password", passwordResetLimiter, forgotPassword);
router.post("/reset-password", passwordSubmitLimiter, resetPassword);

router.get("/recovery", protectRoute, adminOnly, listRequests);
router.post("/recovery/:id", protectRoute, adminOnly, issueCode);

export default router;
