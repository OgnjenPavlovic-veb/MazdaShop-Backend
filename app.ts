import express from "express";
import cors from "cors";
import helmet from "helmet";
import hpp from "hpp";
import userRoutes from "./routes/route.user.js";
import carRoutes from "./routes/route.car.js";
import colorRoutes from "./routes/route.color.js";
import wheelsRoutes from "./routes/route.wheels.js";
import interiorRoutes from "./routes/route.interior.js";
import packageRoutes from "./routes/route.package.js";
import equipmentRoutes from "./routes/route.equipment.js";
import categoryRoutes from "./routes/route.category.js";
import heroRoutes from "./routes/route.hero.js";
import fuelRoutes from "./routes/route.fuel.js";
import driveTypeRoutes from "./routes/router.driveType.js";
import dealershipRoutes from "./routes/route.dealership.js";
import cartRoutes from "./routes/route.cart.js";
import orderRoutes from "./routes/route.order.js";
import notificationRoutes from "./routes/route.notification.js";

const app = express();
app.use(helmet());

app.disabled("x-powered-by");

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173/"
}));
app.use(express.json({ limit: "1mb" }));

app.use(hpp());

app.use("/api/user", userRoutes);
app.use("/api/car", carRoutes);
app.use("/api/color", colorRoutes);
app.use("/api/wheels", wheelsRoutes);
app.use("/api/interior", interiorRoutes);
app.use("/api/package", packageRoutes);
app.use("/api/equipment", equipmentRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/hero", heroRoutes);
app.use("/api/fuel", fuelRoutes);
app.use("/api/driveType", driveTypeRoutes);
app.use("/api/shop", dealershipRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/notification", notificationRoutes);


app.get("/", (req, res) => {
    res.send("API is running.");
});

export default app;