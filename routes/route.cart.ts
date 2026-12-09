import { Router } from "express";
import auth from "../middleware/auth.js";
import { addToCart, updateCart, getMyCart, removeFromCart, clearCart } from "../controllers/cart.controller.js";

const router = Router();

router.get("/getMyCart", auth, getMyCart);

router.put("/addToCart", auth, addToCart);

router.put("/updateCart/:carId", auth, updateCart);

router.delete("/removeFromCart/:carId", auth, removeFromCart);

router.delete("/clearCart", auth, clearCart);

export default router;