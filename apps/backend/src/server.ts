import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { Redis } from "ioredis";
import { createApp } from "./app.js";
import { securityRoutes } from "./security.js";
const db = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:56380", {connectTimeout:2000,maxRetriesPerRequest:1,enableOfflineQueue:false});
redis.on("error", () => console.error("Redis unavailable"));
const app = createApp(async () => {await db.$queryRaw`SELECT 1`; return await redis.ping() === "PONG";}, securityRoutes(db));
const server = app.listen(Number(process.env.PORT || 5100), process.env.PEOPLECORE_HOST || "127.0.0.1", () => console.log("PeopleCore API started"));
function stop(){server.close(async () => {redis.disconnect(); await db.$disconnect(); process.exit(0);});}
process.on("SIGINT",stop); process.on("SIGTERM",stop);
