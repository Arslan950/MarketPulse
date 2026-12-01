import { Router } from "express";
import {
    registerUser,
    verifyUser,
    login,
    logout,
    getUserInfo,
    refreshAccessToken,
    forgotPassword,
    resetForgotPassword,
} from "./auth.controller.js";
import { validation } from "../../middleware/validator.middleware.js";
import {
    userRegistrationValidator,
    userOTPValidator,
    userLoginValidator,
    userForgotPasswordValidator,
    userResetForgotPasswordValidator,
} from "./auth.validator.js";
import { verifyToken } from "../../middleware/auth.middleware.js";

const router = Router();

// unsecured
router.route("/register").post(userRegistrationValidator(), validation, registerUser);
router.route("/verifyOTP").post(userOTPValidator(), validation, verifyUser);
router.route("/login").post(userLoginValidator(), validation, login);
router.route("/forgot-password").post(userForgotPasswordValidator(), validation, forgotPassword);
router.route("/reset-password/:resetPasswordToken").post(userResetForgotPasswordValidator(), validation, resetForgotPassword);
router.route("/refresh-accessToken").post(refreshAccessToken);

// secured
router.route("/logout").post(verifyToken, logout);
router.route("/current-user").get(verifyToken, getUserInfo);

export default router;