import express from 'express';
import { protectRoute } from '../middleware/auth.js';
import { getMessaages, getUsersForSidebar, markMessageAsSeen, sendMessage } from '../controllers/mesaageController.js';

const messageRouter = express.Router();
messageRouter.get("/users", protectRoute, getUsersForSidebar);
messageRouter.get("/:id", protectRoute, getMessaages);
messageRouter.put("/mark/:id", protectRoute, markMessageAsSeen);
messageRouter.post("/send/:id", protectRoute, sendMessage)

export default messageRouter;