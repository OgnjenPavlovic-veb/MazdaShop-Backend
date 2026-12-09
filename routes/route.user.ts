import { Router } from "express";
import auth from "../middleware/auth.js";
import { register, login, me, updateProfile, changePassword } from "../controllers/user.controller.js";
import { validate, registerValidator, loginValidator, 
    updateProfileValidator, passwordChangeValidator } from "../middleware/validator.js";
import { registerLimiter, loginLimiter } from "../middleware/rateLimit.js";


const router = Router();

router.post("/register", registerLimiter, registerValidator, validate, register);

router.post("/login", loginLimiter, loginValidator, validate, login);

router.put("/updateProfile/:userId", auth, updateProfileValidator, validate, updateProfile);

router.put("/changePassword/:userId", auth, passwordChangeValidator, validate, changePassword);

router.get("/me", auth, me);

export default router;