import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { validate } from "../middleware/validator.js";
import { categoryValidator } from "../middleware/settingsValidator.js";
import { categoryList, createCategory, deleteCategory, editCategory } from "../controllers/category.controller.js";

const router = Router();

router.get("/categoryList", categoryList);

router.post("/createCategory", auth, admin, categoryValidator, validate, createCategory);

router.delete("/deleteCategory/:categoryId", auth, admin, deleteCategory);

router.put("/editCategory/:categoryId", auth, admin, categoryValidator, validate, editCategory);

export default router;