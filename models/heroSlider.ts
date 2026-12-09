import { model, Schema, Document } from "mongoose";

interface IHeroSlider extends Document {
    imageUrl: string
    publicId: string;
    order: number;
}

const heroSchema = new Schema<IHeroSlider>({
    imageUrl: {
        type: String,
        requireq: true
    },
    publicId: {
        type: String,
        required: true
    },
    order: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const HeroSlider = model<IHeroSlider>("HeroSlider", heroSchema);

export default HeroSlider;