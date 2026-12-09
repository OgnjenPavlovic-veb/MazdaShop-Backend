import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { validate } from "../middleware/validator.js";
import { interiorValidator } from "../middleware/settingsValidator.js";
import { interiorList, createInterior, deleteInterior, ediiInterior } from "../controllers/interior.controller.js";

const router = Router();

router.get("/interiorList", interiorList);

router.post("/createInterior", auth, admin, interiorValidator, validate, createInterior);

router.delete("/deleteInterior/:interiorId", auth, admin, deleteInterior);

router.put("/ediiInterior/:interiorId", auth, admin, interiorValidator, validate, ediiInterior);

export default router;