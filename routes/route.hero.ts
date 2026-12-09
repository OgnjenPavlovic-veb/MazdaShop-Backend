import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { getHeroImages, addNewHeroImage, deleteHeroImage } from "../controllers/hero.controller.js";
import { uploadImages } from "../confing/cloudinary.js";

const router = Router();

router.get("/getHeroImages", getHeroImages);

router.post("/addNewHeroImage", auth, admin, uploadImages.single("image"), addNewHeroImage);

router.delete("/deleteHeroImage/:id", auth, admin, deleteHeroImage);

export default router;