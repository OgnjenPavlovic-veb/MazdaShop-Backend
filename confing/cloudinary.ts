import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME as string,
    api_key: process.env.CLOUDINARY_API_KEY as string,
    api_secret: process.env.CLOUDINARY_API_SECRET as string
});

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: "Mazda",
        allowed_formats: ["jpg", "jpeg", "png", "webp"]
    } as any
});

export const imagePublicId = (url: string) => {
    const parts = url.split("/upload/");

    if (parts.length < 0) {
        throw new Error("Invalid Cloudinary URL");
    }

    const part = parts[1] as string;

    const pathWithoutVersion = part.replace(/^v\d+\//, "");
    return pathWithoutVersion.replace(/\.[^/.]+$/, "");
}

export const uploadImages = multer({ storage });

export { cloudinary };