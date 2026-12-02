import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../.env"),
});

export const JWT_SECRET = process.env.JWT_SECRET || "214gsdfnw9gw3geh" 
export const PORT = process.env.PORT || 5000;