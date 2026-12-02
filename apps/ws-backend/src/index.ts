import { WebSocketServer, WebSocket } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "@repo/common-backend/config";
import prisma from "@repo/db/schema";

interface User {
  ws: WebSocket;
  userId: string;
  name: string;
  Rooms: string[];
}

interface Message {
  type: "join" | "leave_room" | "message";
  message?: string;
  roomName: string;
}

const users: User[] = [];

const wss = new WebSocketServer({ port: 8080 });

function checkUser(token: string): string | undefined {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    if (!decoded || !decoded.userId) {
      return;
    }

    return decoded.userId;
  } catch (error) {
    console.error("JWT verification failed:", error);
    return;
  }
}

wss.on("connection", (ws, request) => {
  const url = request.url;

  if (!url) {
    ws.close();
    return;
  }

  ws.on("error", console.error);

  const queryParams = new URLSearchParams(url.split("?")[1]);
  const token = queryParams.get("token") || "";

  if (!token) {
    ws.close();
    return;
  }

  const authenticatedUserId = checkUser(token);

  if (!authenticatedUserId) {
    ws.close();
    return;
  }

  // Push user synchronously into memory to prevent race conditions on instant "join" messages
  const userObj: User = {
    ws,
    userId: authenticatedUserId,
    name: "Member",
    Rooms: []
  };
  users.push(userObj);

  // Asynchronously load actual name from database
  prisma.user
    .findUnique({
      where: { id: authenticatedUserId },
      select: { name: true }
    })
    .then((dbUser) => {
      if (dbUser?.name) {
        userObj.name = dbUser.name;
      }
    })
    .catch((err) => console.error("Error fetching user name:", err));

  ws.on("message", async (data) => {
    try {
      const parseData: Message = JSON.parse(data.toString());

      const user = users.find((x) => x.ws === ws);
      if (!user) return;

      if (parseData.type === "join") {
        if (!user.Rooms.includes(parseData.roomName)) {
          user.Rooms.push(parseData.roomName);
        }
      }

      if (parseData.type === "leave_room") {
        user.Rooms = user.Rooms.filter(
          (x) => x !== parseData.roomName
        );
      }

      if (parseData.type === "message") {
        const roomName = parseData.roomName;
        const message = parseData.message;

        if (!message) return;

        // Find or create room in DB if needed so chat can be saved
        let slugData = await prisma.room.findUnique({
          where: {
            slug: roomName
          }
        });

        if (!slugData) {
          slugData = await prisma.room.create({
            data: {
              slug: roomName,
              adminId: authenticatedUserId
            }
          });
        }

        const slugToId = slugData.id;

        // Save chat to DB first to get unique message ID
        const createdChat = await prisma.chat.create({
          data: {
            message,
            userId: authenticatedUserId,
            roomId: slugToId
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        });

        // Broadcast to all connected clients in this room (including sender)
        users.forEach((u) => {
          if (u.Rooms.includes(roomName)) {
            u.ws.send(
              JSON.stringify({
                type: "chat",
                id: createdChat.id,
                roomName,
                message,
                userId: authenticatedUserId,
                user: {
                  id: authenticatedUserId,
                  name: user.name || "Member"
                }
              })
            );
          }
        });
      }
    } catch (error) {
      console.error("WebSocket error:", error);

      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: "error",
            message: "Something went wrong"
          })
        );
      }
    }
  });

  ws.on("close", () => {
    const index = users.findIndex((u) => u.ws === ws);

    if (index !== -1) {
      users.splice(index, 1);
    }
  });
});