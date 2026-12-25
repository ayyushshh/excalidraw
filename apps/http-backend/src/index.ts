import express from 'express';
const app = express();
dotenv.config({
    path: '../.env',
});

import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { PORT } from '@repo/common-backend/config';
import cors from 'cors';

//db connect logic: this is express here so we can use it in the controllers
startServer();

// middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
)

// routes
import userRoute from './route/user.route.js';
import roomRoute from './route/room.route.js';

app.use('/api/v1/user', userRoute);
app.use('/api/v1/room', roomRoute);

function startServer(){
    const server = app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    })
    server.on('error', (error)=>{
        console.log("server error", error);
        throw error;
    });
}