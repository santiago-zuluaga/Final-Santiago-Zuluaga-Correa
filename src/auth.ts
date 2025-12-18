import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { getDB } from "./db/mongo";
import { ObjectId } from "mongodb";
import { COLLECTION_TRAINERS } from "./utils";

dotenv.config();

const SECRET = process.env.SECRET;

type TokenPayload = {
    userId: string;
};

export const signToken = (userId: string) =>
    jwt.sign({ userId }, SECRET!, { expiresIn: "1h" });

export const verifyToken = (token: string): TokenPayload | null => {
    try {
        return jwt.verify(token, SECRET!) as TokenPayload;
    } catch {
        return null;
    }
};

export const getUserFromToken = async (token: string) => {
    const payload = verifyToken(token);
    if (!payload) return null;
    const db = getDB();
    return db.collection(COLLECTION_TRAINERS).findOne({
        _id: new ObjectId(payload.userId),
    });
};
