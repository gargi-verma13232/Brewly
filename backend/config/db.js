const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.MONGO_URI);

        console.log("☕ BREWLY DATABASE CONNECTED");
        console.log(`Host: ${connection.connection.host}`);
        console.log(`Database: ${connection.connection.name}`);

    } catch (error) {
        console.error("Database Connection Error:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;