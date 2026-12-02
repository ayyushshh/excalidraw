import { z } from 'zod';

const userSigninValidator = z.object({
    email: z.string().email(),
    password: z.string(),
});

const userSignupValidator = z.object({
    email: z.string().email(),
    password: z.string(),
    name: z.string(),
    photo: z.string().optional(),
});

const roomValidator = z.object({
    slug: z.string(),
    adminId: z.string(),
});

export {
    userSigninValidator,
    userSignupValidator,
    roomValidator
}