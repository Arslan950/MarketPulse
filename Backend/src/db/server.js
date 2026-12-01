import mongoose from "mongoose"
import dns from "dns"
import { env } from "../config/env.js";

dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
])

const connectDB = async () => {
    try {
        await mongoose.connect(env.mongoUri);
        console.log("✅ Connected to DB");
    } catch (error) {
        console.log("❌ Connection Failed",error);
        process.exit(1);
    }
}

export default connectDB ;
