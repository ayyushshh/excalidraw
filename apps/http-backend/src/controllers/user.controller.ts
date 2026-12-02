import { ApiResponse } from '../apiResponse.js';
import { Request, Response, CookieOptions } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userSigninValidator, userSignupValidator } from '@repo/common-backend/validators';
import prisma from '@repo/db/schema';
import { JWT_SECRET } from '@repo/common-backend/config';

const generateToken = (userId: string) => {
    return jwt.sign({ userId }, JWT_SECRET as string);
}

const cookieOptions: CookieOptions = {
    httpOnly: false,
    secure: false,
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000
}

const userSignup = async (req: Request, res: Response<ApiResponse>) => {
    const { email, password, name, photo } = req.body;
    const validation = userSignupValidator.safeParse({ email, password, name });
    if (!validation.success) {
        return res.json({
            status: 400,
            success: false,
            message: validation.error.issues[0]?.message || 'Invalid data'
        })
    }
    // finding in database
    const user = await prisma.user.findFirst({ where: { email: validation.data.email } });
    if (user) {
        return res.json({
            status: 400,
            success: false,
            message: "User already exists"
        })
    }
    // hashing password
    const hashedPassword = await bcrypt.hash(password, 10);
    // creating user 
    const newUser = await prisma.user.create({
        data: {
            email: validation.data.email,
            password: hashedPassword,
            name: validation.data.name,
            photo: validation.data.photo
        }
    });
    // creating token
    if (!newUser) {
        return res.json({
            status: 400,
            success: false,
            message: "Internal server error"
        })
    }
    const token = generateToken(newUser.id);
    res
        .cookie('token', token, cookieOptions)
        .json({
            status: 200,
            success: true,
            message: "User created successfully",
            jwtToken: token
        })
}


const userSignin = async (req: Request, res: Response<ApiResponse>) => {
    const { email, password } = await req.body;
    const validation = userSigninValidator.safeParse({ email, password });
    if (!validation.success) {
        return res.json({
            status: 400,
            success: false,
            message: validation.error.issues[0]?.message || 'Invalid data'
        })
    }
    // finding in database
    const user = await prisma.user.findFirst({ where: { email } });
    if (!user) {
        return res.json({
            status: 400,
            success: false,
            message: "User not found"
        })
    }
    // checking password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
        return res.json({
            status: 400,
            success: false,
            message: "Invalid password"
        })
    }
    // creating token
    const token = generateToken(user.id);
    res
        .cookie('token', token, cookieOptions)
        .json({
            status: 200,
            success: true,
            message: "User logged in successfully",
            jwtToken: token
        })
}

const userLogout = async (req: Request, res: Response<ApiResponse>) => {
    res
        .clearCookie('token', cookieOptions)
        .cookie('token', '', { ...cookieOptions, maxAge: 0 })
        .json({
            status: 200,
            success: true,
            message: "User logged out successfully"
        })
}

export {
    userSignin,
    userSignup,
    userLogout
}