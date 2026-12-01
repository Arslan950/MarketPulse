import { User } from "./user.model.js";
import { InitialUser } from "./initialUser.model.js";
import { env } from "../../config/env.js";
import { ApiResponse } from "../../utils/api-response.js"
import { ApiError } from "../../utils/api-error.js"
import { asyncHandler } from "../../utils/async-handler.js"
import { sendEmail, emailVerificationMail, resetPasswordMail } from "../../utils/mail.js";
import { optionsAccessToken, optionsRefreshToken } from "../../utils/cookies-options.js";
import { generateTokens, generateOTP, hashPassword } from "./auth.service.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";


const registerUser = asyncHandler(async (req, res) => {
    const { email, password, fullName } = req.body;

    const userExist = await User.findOne({
        $or: [{ fullName }, { email }]
    })

    if (userExist) {
        throw new ApiError(409, "User with same name or email already exists");
    }

    const hashedPassword = await hashPassword(password);
    const { OTP, hashedOTP } = await generateOTP();

    await InitialUser.deleteOne({ email });

    const tempUser = await InitialUser.create({
        fullName,
        email,
        password: hashedPassword,
        OTP: hashedOTP
    });

    await sendEmail(
        {
            email: tempUser?.email,
            subject: "Please verify yourself a valid user!",
            mailgenContent: emailVerificationMail(
                tempUser?.fullName,
                OTP
            ),
        }
    );

    const createdUser = await InitialUser.findById(tempUser._id).select(
        "-password -OTP",
    )

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while creating a temporary user");
    }

    return res
        .status(201)
        .json(
            new ApiResponse(201, { tempUser: createdUser }, "A verification email has been sent to your email")
        )

});

const verifyUser = asyncHandler(async (req, res) => {
    const { email, enteredOTP } = req.body;
    if (!enteredOTP) { throw new ApiError(400, "Please Provide a valid OTP") }

    const hashedOTP = crypto
        .createHmac("sha256", env.otpServerSecret)
        .update(enteredOTP)
        .digest("hex")

    const user = await InitialUser.findOne({
        email: email,
        OTP: hashedOTP,
        createdAt: { $gt: new Date(Date.now() - 10 * 60 * 1000) }
    });

    if (!user) { throw new ApiError(400, "Invalid OTP") }

    const createUser = await User.create({
        fullName: user?.fullName,
        email: user?.email,
        password: user?.password,
        isEmailVerified: true
    });

    await InitialUser.deleteOne({ _id: user._id });

    const createdUser = await User.findById(createUser._id).select(
        "-password -refreshToken -resetPasswordToken -resetPasswordExpires"
    )

    if (!createdUser) { throw new ApiError(500, "Failed to finalize user registration") }

    return res
        .status(200)
        .json(
            new ApiResponse(200, { user: createdUser }, "User created successfully")
        )

})

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email) {
        throw new ApiError(400, "Email is required for login");
    }

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(400, "User does not exists");
    }
    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(400, "Incorrect password !");
    }

    const { accessToken, refreshToken } = await generateTokens(user._id);

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpires",
    )

    return res
        .status(200)
        .cookie("accessToken", accessToken, optionsAccessToken)
        .cookie("refreshToken", refreshToken, optionsRefreshToken)
        .json(
            new ApiResponse(200, { user: loggedInUser, accessToken, refreshToken }, "User logged in succesfully")
        )

});

const logout = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: "",
            }
        },
        {
            returnDocument: "after"
        }
    );

    return res
        .status(200)
        .clearCookie("accessToken", optionsAccessToken)
        .clearCookie("refreshToken", optionsRefreshToken)
        .json(
            new ApiResponse(200, {}, "Logged out succesfully")
        )
});

const getUserInfo = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(
            new ApiResponse(200, { "data": req.user }, "Fetched User data")
        )
});


const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized access");
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, env.refreshTokenSecret);
        const user = await User.findById(decodedToken?._id);

        if (!user) {
            throw new ApiError(401, "Invalid refresh Token");
        }

        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh Token is expired");
        }

        const { accessToken, refreshToken: newRefreshToken } = await generateTokens(user._id);

        return res
            .status(200)
            .cookie("accessToken", accessToken, optionsAccessToken)
            .cookie("refreshToken", newRefreshToken, optionsRefreshToken)
            .json(
                new ApiResponse(
                    200,
                    { accessToken, refreshToken: newRefreshToken },
                    "Access Token refreshed"
                )
            );
    } catch (error) {
        throw new ApiError(401, "Invalid Refresh Token");
    }
});

const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(439, "Email entered do not exist");
    }

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = tokenExpiry;

    await user.save({ validateBeforeSave: false });

    await sendEmail(
        {
            email: user?.email,
            subject: "Click below to change your password",
            mailgenContent: resetPasswordMail(
                user?.fullName,
                `${env.frontendUrl}/reset-password/${unHashedToken}`
            ),
        }
    );

    return res
        .status(201)
        .json(
            new ApiResponse(201, {}, "reset password mail has been sent to you mail ID")
        )

});

const resetForgotPassword = asyncHandler(async (req, res) => {
    const { resetPasswordToken } = req.params;
    const { newPassword } = req.body;

    if (!resetPasswordToken) {
        throw new ApiError(450, "Token not found")
    };

    let hashedToken = crypto.createHash("sha256").update(resetPasswordToken).digest("hex");

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() }
    })

    if (!user) {
        throw new ApiError(449, "Either the token is inavlid or expired")
    }

    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    user.password = await hashPassword(newPassword);

    await user.save({ validateBeforeSave: false });

    return res
        .status(201)
        .json(
            new ApiResponse(201, "your password is sucessfully changed")
        )

});

export {
    registerUser,
    verifyUser,
    login,
    logout,
    getUserInfo,
    refreshAccessToken,
    forgotPassword,
    resetForgotPassword,
};