import express, {type Router} from "express";
import cors from "cors";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
export function createApp(check: () => Promise<boolean> = async () => false, routes?: Router) {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.PEOPLECORE_TRUST_PROXY === "1") app.set("trust proxy", 1);
  app.use(helmet(), cors({origin: process.env.FRONTEND_URL || "http://localhost:3100"}), express.json({limit:"64kb"}));
  app.use((_req,res,next) => {res.setHeader("X-Request-ID", randomUUID()); next();});
  app.get("/health", (_req,res) => {res.json({success:true,service:"peoplecore-api"});});
  app.get("/ready", async (_req,res) => {
    let ready = false;
    try {ready = await check();} catch {ready = false;}
    res.status(ready ? 200 : 503).json({success:ready,status:ready ? "ready" : "unavailable"});
  });
  if (routes) app.use("/v1", routes);
  app.use((_req,res) => {res.status(404).json({success:false,error:"Not found"});});
  return app;
}
