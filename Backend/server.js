import express from "express";
import "dotenv/config";
import cors from "cors";
import http from "http" ;
import { connectDB } from "./lib/db.js";
import userRouter from "./routes/userRoutes.js";
import messageRouter from "./routes/messageRouter.js";
import { Server } from "socket.io";

//Create express app and http server
const app = express()
const server = http.createServer(app)

//Initialize socket.io server
export const io = new Server(server,{
    cors: { origin: "*" }
});


//store online users
export const userSocketMap = {}; // userId: SocketId

//Socket.io connection handler
io.on("connection" , (socket)=>{
  const userId  = socket.handshake.query.userId;
  console.log("User Connected", userId);
  
  if(userId) userSocketMap[userId] = socket.id;

  //Eit online users to all connected client
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect",()=>{
    console.log("User Disconnected", userId);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap))
    
  })
  
})


//Middleware setup
// app.use(express.json({limit: "4mb"}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));


app.use(cors());

// Routes setup
app.use('/status',(req,resp)=>resp.send("server is live"));
app.use('/auth', userRouter)
app.use('/messages', messageRouter )

// Connect to MongoDb

  await connectDB();

const PORT = process.env.PORT || 5000;
server.listen(PORT, ()=> console.log("server is runing on port:" + PORT));

