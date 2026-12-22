
import express from "express";
import AutomatedOffer from "../models/AutomatedOffer.js";
import { runAutomations } from "../services/automationService.js";

const router = express.Router();

// Get all automated coupons
router.get("/", async (req, res) => {
  try {
    await AutomatedOffer.updateMany(
      {
        status: "Active",
        expiry: { $lt: new Date() },
      },
      { $set: { status: "Expired" } }
    );

    const offers = await AutomatedOffer.find()
      .populate("customer", "name phone")
      .sort({ createdAt: -1 });

    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Run automation manually
router.post("/run", async (req, res) => {
  try {
    await runAutomations();

    res.json({
      success: true,
      message: "Automation completed successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Redeem coupon
router.post("/redeem", async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required",
      });
    }

    const couponCode = code.trim().toUpperCase();

    const coupon = await AutomatedOffer.findOneAndUpdate(
      {
        code: couponCode,
        status: "Active",
        expiry: { $gte: new Date() },
      },
      {
        $set: {
          status: "Redeemed",
          redeemedAt: new Date(),
        },
      },
      { new: true }
    ).populate("customer", "name phone");

    if (!coupon) {
      const existing = await AutomatedOffer.findOne({
        code: couponCode,
      });

      if (!existing) {
        return res.status(404).json({
          success: false,
          message: "Invalid coupon code",
        });
      }

      if (existing.status === "Redeemed") {
        return res.status(400).json({
          success: false,
          message: "Coupon has already been redeemed",
        });
      }

      if (new Date(existing.expiry) < new Date()) {
        await AutomatedOffer.updateOne(
          { _id: existing._id },
          { $set: { status: "Expired" } }
        );

        return res.status(400).json({
          success: false,
          message: "Coupon has expired",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Coupon cannot be redeemed",
      });
    }

    res.json({
      success: true,
      message: "Coupon redeemed successfully!",
      coupon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
