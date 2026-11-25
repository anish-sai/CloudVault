import "dotenv/config";

import express from "express";
import cookieParser from "cookie-parser";
import { connectDB } from "./src/config/db.js";


const app = express();




// 2. Middleware
app.use(express.json());
app.use(cookieParser());





// 5. Error Handling
app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        message: "Something went wrong"
    });
});


// 6. Connect Database and Start Server
async function startServer() {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();