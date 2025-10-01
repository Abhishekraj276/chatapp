import express from "express";
import { login, searchUsers, signup, updateProfile } from "../controllers/userController.js";
import { checkAuth, protectRoute } from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.post("/signup",signup);
userRouter.post("/login",login);
userRouter.put("/update-profile",protectRoute, updateProfile);
userRouter.get("/check",protectRoute,checkAuth);
userRouter.get('/search', protectRoute, searchUsers);


export default userRouter;
