import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { createShop, deleteShop, updateShop, shopList } from "../controllers/dealership.controller.js";
import { dealershipValidator, updateDealershipValidator } from "../middleware/settingsValidator.js";
import { validate } from "../middleware/validator.js";

const router = Router();

router.post("/createShop", auth, admin, dealershipValidator, validate, createShop);

router.delete("/deleteShop/:shopId", auth, admin, deleteShop);

router.put("/updateShop/:shopId", auth, admin, updateDealershipValidator, validate, updateShop);

router.get("/shopList", shopList);

export default router;