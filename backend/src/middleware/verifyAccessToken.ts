import type { Request, Response, NextFunction } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";

const issuer = process.env.KEYCLOAK_ISSUER!;
const audience = process.env.KEYCLOAK_AUDIENCE!;

if (!issuer || !audience) {
  throw new Error("KEYCLOAK_ISSUER and KEYCLOAK_AUDIENCE must be configured");
}

const jwks = createRemoteJWKSet(
  new URL(`${issuer}/protocol/openid-connect/certs`),
);

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    issuer: string;
    audience: string[];
  };
}

export async function verifyAccessToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Missing or invalid Authorization header",
      });
    }

    const token = authorization.slice("Bearer ".length);

    const { payload } = await jwtVerify(token, jwks, {
      issuer,
      audience,
    });

    if (!payload.sub) {
      return res.status(401).json({
        error: "Token does not contain a subject",
      });
    }

    req.user = {
      id: payload.sub,
      issuer,
      audience: Array.isArray(payload.aud) ? payload.aud : [payload.aud!],
    };

    next();
  } catch {
    return res.status(401).json({
      error: "Invalid or expired access token",
    });
  }
}
