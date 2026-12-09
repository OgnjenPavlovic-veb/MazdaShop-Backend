import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { validate } from "../middleware/validator.js";
import { equipmentVlidator } from "../middleware/settingsValidator.js";
import { equipmentList, createEquipment, deleteEquipment, editEquipment } from "../controllers/equipment.controller.js";

const router = Router();

router.get("/equipmentList", equipmentList);

router.post("/createEquipment", auth, admin, equipmentVlidator, validate, createEquipment);

router.delete("/deleteEquipment/:equipmentId", auth, admin, deleteEquipment);

router.put("/editEquipment/:equipmentId", auth, admin, equipmentVlidator, validate, editEquipment);

export default router;