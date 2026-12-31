import { ApiResponse } from '../apiResponse.js';
import type { Request, Response} from 'express';
import { roomValidator } from '@repo/common-backend/validators';
import { joinRoom, listRooms } from "@repo/db/rooms";
import prisma from '@repo/db/schema';

const roomCreation = async (req : Request, res : Response<ApiResponse>) => {
    // const { slug, adminId = req.user.id } = req.body;
    const adminId = req.user?.id;
    if(!adminId){
        return res.status(400).json({
            status: 400,
            success: false,
            message: "User not found, please login"
        })
    }
    const { slug } = req.body;
    const validation = roomValidator.safeParse({ slug, adminId });
    if(!validation.success){
        return res.status(400).json({
            status: 400,
            success: false,
            message: validation.error.issues[0]?.message || 'Invalid data'
        })
    }
    // finding in database
    const room = await prisma.room.findFirst( { where : { slug } } );
    if(room){
        return res.status(400).json({
            status: 400,
            success: false,
            message: "Room already exists"
        })
    }
    // creating room 
    const newRoom = await prisma.room.create({
        data: {
            slug,
            adminId
        }
    });
    if(!newRoom){
        return res.status(500).json({
            status: 500,
            success: false,
            message: "Internal server error"
        })
    }
    res.status(200).json({
        status: 200,
        success: true,
        message: "Room created successfully",
        data: newRoom
    })
}

export async function myRooms(req: Request, res: Response) {
    if (!req.userId) return res.status(401).json({ success: false });
    const rooms = await listRooms(prisma, req.userId);
    return res.json({ success: true, data: { rooms } });
}

export async function roomJoin(req: Request, res: Response) {
    if (!req.userId) return res.status(401).json({ success: false });
    const slug = typeof req.body?.slug === "string" ? req.body.slug.trim() : "";
    if (!slug) return res.status(400).json({ success: false, message: "Enter a room name." });
    const room = await joinRoom(prisma, req.userId, slug);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });
    return res.json({ success: true, data: room });
}

const checkRoomExist = async (req: Request, res: Response) => {
    const roomName = String(req.params.slugName);
    if (!req.userId) return res.status(401).json({ success: false });
    const room = await prisma.room.findUnique({
        where: { slug: roomName },
        include: { memberships: { where: { userId: req.userId }, select: { roomId: true } } },
    })
    if (!room) {
        return res.status(200).json({
            message: "Room not found",
            success: false
        })
    }
    const { memberships, ...details } = room;
    return res.status(200).json({
        message: "Room found",
        success: true,
        data: { ...details, needsJoin: room.adminId !== req.userId && memberships.length === 0 }
    })
}

const getChats = async (request: Request, response: Response)=> {
    const rawParam = request.params.roomId;
    const param = Array.isArray(rawParam) ? rawParam[0] : rawParam;
    let targetRoomId: number | undefined;

    if (param) {
        const roomBySlug = await prisma.room.findFirst({
            where: { slug: param }
        });
        if (roomBySlug) {
            targetRoomId = roomBySlug.id;
        } else if (!isNaN(Number(param))) {
            targetRoomId = Number(param);
        }
    }

    if(!targetRoomId){
        return response.status(200).json({
            success: true,
            message: "Room has no chats yet",
            data: [],
            room: null
        })
    }

    const roomDetails = await prisma.room.findUnique({
        where: { id: targetRoomId }
    })

    const messages = await prisma.chat.findMany({
        where: {
            roomId: targetRoomId 
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        },
        orderBy: {
            id: 'asc'
        },
        take: 50
    })

    return response.status(200).json({
        success: true,
        message: "Chats fetched successfully",
        data: messages,
        room: roomDetails
    })
}

export {
    roomCreation,
    getChats,
    checkRoomExist
}
