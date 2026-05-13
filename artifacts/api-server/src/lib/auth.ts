import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const ACCESS_SECRET = process.env["SESSION_SECRET"] ?? "mednexus-access-secret";
const REFRESH_SECRET = process.env["SESSION_SECRET"] + "-refresh" ?? "mednexus-refresh-secret";
const ACCESS_EXPIRES = "15m";
const REFRESH_EXPIRES = "7d";

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signAccessToken(payload: { userId: string; role: string; branchId?: string | null }): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
}

export function signRefreshToken(payload: { userId: string }): string {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });
}

export function verifyAccessToken(token: string): { userId: string; role: string; branchId?: string | null } {
  return jwt.verify(token, ACCESS_SECRET) as { userId: string; role: string; branchId?: string | null };
}

export function verifyRefreshToken(token: string): { userId: string } {
  return jwt.verify(token, REFRESH_SECRET) as { userId: string };
}
