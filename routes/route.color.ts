import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { validate } from "../middleware/validator.js";
import { colorValidator } from "../middleware/settingsValidator.js";
import { colorList, createColor, editColor, deleteColor } from "../controllers/color.controller.js";


const router = Router();

router.get("/colorList", colorList);

router.post("/createColor", auth, admin, colorValidator, validate, createColor);

router.put("/editColor/:colorId", auth, admin, colorValidator, validate, editColor);

router.delete("/deleteColor/:colorId", auth, admin, deleteColor);

export default router;