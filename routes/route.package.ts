import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { validate } from "../middleware/validator.js";
import { packageValidator } from "../middleware/settingsValidator.js";
import { packageList, createPackage, deletePackage, editPackage } from "../controllers/package.colnroller.js";

const router = Router();

router.get("/packageList", packageList);

router.post("/createPackage", auth, admin, packageValidator, validate, createPackage);

router.delete("/deletePackage/:packageId", auth, admin, deletePackage);

router.put("/editPackage/:packageId", auth, admin, packageValidator, validate, editPackage);

export default router;