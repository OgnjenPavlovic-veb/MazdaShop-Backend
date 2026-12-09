import DriveType from "../models/driveType.js";

export const driveTypeSeed = async () => {
    try {
        const driveTypes = [
            { name: "Front-Wheel Drive (FWD)", isActive: true }
        ];

        for (const driveType of driveTypes) {
            const existingDriveType = await DriveType.find({ name: driveType.name });
            if (!existingDriveType) {
                await DriveType.create(driveType);
                console.log("DriveType seeded successfully.");
            }
        }
    } catch (err: any) {
        console.error("Error in Drive Type seed file.", err);
    }
}