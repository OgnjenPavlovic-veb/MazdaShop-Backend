import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { createDriveType, deleteDriveType, updateDriveType, driveTypeList } from "../controllers/driveType.controller.js";


const router = Router();

router.get("/driveTypeList", driveTypeList);

router.post("/createDriveType", auth, admin, createDriveType);

router.delete("/deleteDriveType/:driveTypeId", auth, admin, deleteDriveType);

router.put("/updateDriveType/:driveTypeId", auth, admin, updateDriveType);

export default router;