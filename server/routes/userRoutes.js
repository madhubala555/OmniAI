import express from 'express'
import { getPublishedCreations, getUserCreations, toggleLikeCreation, debugCreations, clearAllCreations } from '../controllers/userController.js';

const userRouter = express.Router();

userRouter.get("/get-user-creations", getUserCreations)
userRouter.get("/get-published-creations", getPublishedCreations)
userRouter.post("/toggle-like-creation", toggleLikeCreation)
userRouter.get("/debug-creations", debugCreations)
userRouter.get("/clear-all-creations", clearAllCreations)

export default userRouter;