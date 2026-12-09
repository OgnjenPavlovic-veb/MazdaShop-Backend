import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { validate } from "../middleware/validator.js";
import { wheelsValidator } from "../middleware/settingsValidator.js";
import { wheelsList , createWheels, deleteWheels, editWheels } from "../controllers/wheels.controller.js";

const router = Router();

router.post("/createWheels", auth, admin, wheelsValidator, validate, createWheels);

router.delete("/deleteWheels/:wheelsId", auth, admin, deleteWheels);

router.put("/editWheels/:wheelsId", auth, admin, wheelsValidator, validate, editWheels);

router.get("/wheelsList", wheelsList);

export default router;