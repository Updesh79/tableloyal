
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import customerRoutes from "./routes/customerRoutes.js";
import offerRoutes from "./routes/offerRoutes.js";
import automationRoutes from "./routes/automationRoutes.js";

import {
  startAutomationScheduler,
  runAutomations,
} from "./services/automationService.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    process.env.FRONTEND_URL,
  ].filter(Boolean),
}));

app.use(express.json());
app.use("/api/automations", automationRoutes);

app.get("/", (req, res) => {
  res.send("TableLoyal API is running");
});

// Manual automation test
app.get("/api/test-automation", async (req, res) => {
  try {
    await runAutomations();

    res.json({
      success: true,
      message: "Automation test completed",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

app.use("/api/customers", customerRoutes);
app.use("/api/offers", offerRoutes);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    startAutomationScheduler();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
  });
