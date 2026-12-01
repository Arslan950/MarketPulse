import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser"
import healthCheckRouter from "./modules/healthCheck/healthCheck.route.js";
import authRouter from './modules/auth/auth.route.js';
import productRouter from "./modules/inventory/product.route.js";
import procurementRouter from "./modules/procurement/procurement.route.js";
import businessRouter from "./modules/business/business.route.js";
import salesRouter from "./modules/sales/sales.route.js";
import aiRouter from "./modules/ai/ai.route.js";
import { errorHandler } from "./middleware/errorHandler.middleware.js";
import { ApiError } from "./utils/api-error.js";
import { env } from "./config/env.js";

const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// cors 
app.use(cors({
    origin: env.cors,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}))

app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/inventory", productRouter);
app.use("/api/v1/catalog", procurementRouter);
app.use("/api/v1/business", businessRouter);
app.use("/api/v1/sales", salesRouter);
app.use("/api/v1/ai", aiRouter)

app.get("/", (req, res) => {
    res.send("Hello world");
});


app.use((req, res, next) => {
    next(new ApiError(404, `Resource not found: ${req.method} ${req.originalUrl}`));
});

app.use(errorHandler);


export default app;
