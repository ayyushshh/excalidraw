import { User } from "@repo/db/schema";

declare global {
  namespace Express {
    interface Request {
      user?: User | null;
      userId?: string;
    }
  }
}