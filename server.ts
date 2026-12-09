import "dotenv/config";

import app from "./app.js";
import connectDB from "./confing/db.js";
import { categorySeedOther } from "./seed/categorySeed.js";
import { colorSeed } from "./seed/colorSeed.js";
import { wheelsSeed } from "./seed/wheelsSeed.js";
import { interiorSeed } from "./seed/interiorSeed.js";
import { equipmentSeed } from "./seed/equipmentSeed.js";
import { packageSeed } from "./seed/packageSeed.js";
import { fuelSeed } from "./seed/fuelSeed.js";
import { driveTypeSeed } from "./seed/driveTypeSeed.js";


const PORT = process.env.PORT

const startServer = async () => {
    try {
        await connectDB();

        await categorySeedOther();
        await colorSeed();
        await wheelsSeed();
        await interiorSeed();
        await equipmentSeed();
        await packageSeed();
        await fuelSeed();
        await driveTypeSeed();

        console.log("SMTP CONFIG CHECK:", {
            host: Boolean(process.env.SMTP_HOST),
            port: Boolean(process.env.SMTP_PORT),
            user: Boolean(process.env.SMTP_USER),
            pass: Boolean(process.env.SMTP_PASS),
            from: Boolean(process.env.SMTP_FROM)
        });

        app.listen(PORT, () => {
            console.log(`Server running on PORT ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();