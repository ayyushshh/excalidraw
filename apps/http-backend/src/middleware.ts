import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { JWT_SECRET } from '@repo/common-backend/config';
import prisma from '@repo/db/schema';

// Define custom interface for your payload
interface CustomJwtPayload extends JwtPayload {
  userId: string;
}

export const protect = async (req: Request, res: Response, next: NextFunction) => {
  let token: string | undefined;

  if (req.cookies?.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      status: 401,
      success: false,
      message: 'Unauthorized: No token provided',
    });
  }

  try {
    // Cast decoded payload to CustomJwtPayload
    const decoded = jwt.verify(token, JWT_SECRET as string) as CustomJwtPayload;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user) {
      return res.status(401).json({
        status: 401,
        success: false,
        message: 'Unauthorized: User not found',
      });
    }

    req.user = user;
    req.userId = user.id; // Optional: set userId directly as well
    next();
  } catch (error) {
    return res.status(401).json({
      status: 401,
      success: false,
      message: 'Unauthorized: Invalid or expired token',
    });
  }
};