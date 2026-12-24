import crypto from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import User from "@/models/User";

const scrypt = promisify(crypto.scrypt);
const COOKIE_NAME = "spendly_session";
const SESSION_DAYS = 30;

export async function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derivedKey = await scrypt(password, salt, 64);
    return `${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password, storedHash) {
    const [salt, key] = storedHash.split(":");
    if (!salt || !key) return false;
    const derivedKey = await scrypt(password, salt, 64);
    const storedKey = Buffer.from(key, "hex");
    return storedKey.length === derivedKey.length && crypto.timingSafeEqual(storedKey, derivedKey);
}

const tokenHash = (token) => crypto.createHash("sha256").update(token).digest("hex");

export async function startSession(userId) {
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await User.findByIdAndUpdate(userId, { sessionTokenHash: tokenHash(token), sessionExpiresAt: expires });
    cookies().set(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        expires,
        path: "/",
    });
}

export async function getCurrentUser() {
    const token = cookies().get(COOKIE_NAME)?.value;
    if (!token) return null;

    return User.findOne({
        sessionTokenHash: tokenHash(token),
        sessionExpiresAt: { $gt: new Date() },
    }).select("_id name email").lean();
}

export async function endSession() {
    const token = cookies().get(COOKIE_NAME)?.value;
    if (token) await User.updateOne({ sessionTokenHash: tokenHash(token) }, { $unset: { sessionTokenHash: 1, sessionExpiresAt: 1 } });
    cookies().set(COOKIE_NAME, "", { httpOnly: true, expires: new Date(0), path: "/" });
}

export const publicUser = (user) => ({ _id: user._id, name: user.name, email: user.email });
