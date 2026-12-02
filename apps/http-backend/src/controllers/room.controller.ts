import { ApiResponse } from '../apiResponse.js';
import type { Request, Response} from 'express';
import { roomValidator } from '@repo/common-backend/validators';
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

// const roomJoin = async (req : Request, res : Response<ApiResponse>) => {
//     const { slug } = await req.body;
//     const userID = req.user.id;
//     if(!userID){
//         return res.json({
//             status: 400,
//             success: false,
//             message: "User not found"
//         })
//     }    
//     const validation = roomValidator.safeParse({ slug });
//     if(!validation.success){
//         return res.json({
//             status: 400,
//             success: false,
//             message: validation.error.issues[0]?.message || 'Invalid data'
//         })
//     }
//     // finding in database
//     const getRoomId = await slugToRoomId(slug);
//     if(!getRoomId){
//         return res.json({
//             status: 400,
//             success: false,
//             message: "Room not found"
//         })
//     }

//     const createRoomInUser = await prisma.user.update({
//         where: {
//             id: userID
//         },
//         data: {
//             rooms: {
//                 set: [getRoomId]
//             }
//         }
//     })

//     return res.json({
//         status: 200,
//         success: true,
//         message: "Room joined successfully"
//     })
// }

const checkRoomExist = async (req: Request, res: Response) => {
    const roomName = String(req.params.slugName);
    const room = await prisma.room.findFirst({
        where: { slug: roomName }
    })
    if (!room) {
        return res.status(200).json({
            message: "Room not found",
            success: false
        })
    }
    return res.status(200).json({
        message: "Room found",
        success: true,
        data: room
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

const slugToRoomId = async function (slug : string){
    if(!slug) return;
    const roomId = await prisma.room.findFirst({
        where: {
            slug: slug
        }
    })
    return roomId?.id;
}