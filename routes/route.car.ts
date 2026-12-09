import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { createCarModel, deleteCarModel, carModelsList, editCarModel } from "../controllers/car.controller.js";
import { uploadImages } from "../confing/cloudinary.js";
import { createCarModelValidator, validate, updateCarValidator } from "../middleware/validator.js";

const router = Router();

router.post("/createCarModel", auth, admin, uploadImages.array("images", 25), createCarModelValidator, validate, createCarModel);

router.delete("/deleteCarModel/:carId", auth, admin, deleteCarModel);

router.get("/carModelsList", carModelsList);

router.put("/editCarModel/:carId", auth, admin, uploadImages.array("images", 25), updateCarValidator, validate, editCarModel);

export default router;