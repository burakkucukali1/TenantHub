import "dotenv/config";
import express from "express";
import cors from "cors";
import {
  verifyAccessToken,
  type AuthenticatedRequest,
} from "./middleware/verifyAccessToken.js";

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors({
  origin: "http://localhost:3000",
}));

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "TenantHub API",
  });
});

app.get(
  "/api/me",
  verifyAccessToken,
  (req: AuthenticatedRequest, res) => {
    res.json({
      message: "Access token successfully verified",
      user: req.user,
    });
  }
);

app.listen(port, () => {
  console.log(`TenantHub API running on http://localhost:${port}`);
});
