import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { createFuel, deleteFuel, updateFuel, fuelList } from "../controllers/fuel.controller.js";

const router = Router();

router.get("/fuelList", fuelList);

router.post("/createFuel", auth, admin, createFuel);

router.delete("/deleteFuel/:fuelId", auth, admin, deleteFuel);

router.put("/updateFuel/:fuelId", auth, admin, updateFuel)

export default router;