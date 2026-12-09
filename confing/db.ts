import mongoose from "mongoose";

 const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log("mongoose is connected."); 
    } catch (err) {
        console.error("Error connecting to mongoDB", err);
        process.exit(1)
    }
}

export default connectDB;