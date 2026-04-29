import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const PORT = Number(process.env.PORT ?? 4000);
const DATABASE_URL = process.env.DATABASE_URL;

if (!JWT_SECRET) throw new Error("JWT_SECRET is required");
if (!DATABASE_URL) throw new Error("DATABASE_URL is required");

export const env = {
  JWT_SECRET,
  PORT,
  DATABASE_URL,
};
