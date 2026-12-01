import { User } from "../modules/auth/user.model.js";
import { ApiError } from "../utils/api-error.js";
import { env } from "../config/env.js";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/async-handler.js";

export const verifyToken = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
        throw new ApiError(401, "Unauthorized Token");
    }

    try {
        const decodedToken = jwt.verify(token, env.accessTokenSecret);
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken");

        if (!user) {
            throw new ApiError(401, "Invalid access Token");
        }
        req.user = user ;
        next();
    } catch (error) {
        throw new ApiError(401, "Invalid access Token");
    }
});