
import express from "express";
import AutomatedOffer from "../models/AutomatedOffer.js";
import Offer from "../models/Offer.js";
import { runAutomations } from "../services/automationService.js";

const router = express.Router();

// Get automated coupons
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
      .populate("customer", "name phone marketingConsent")
      .sort({ createdAt: -1 });

    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Run automation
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
    const code = req.body.code?.trim().toUpperCase();

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required",
      });
    }

    let coupon = await AutomatedOffer.findOneAndUpdate(
      {
        code,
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
    ).populate("customer", "name phone marketingConsent");

    if (coupon) {
      return res.json({
        success: true,
        message: "Coupon redeemed successfully!",
        coupon,
      });
    }

    const normalOffer = await Offer.findOneAndUpdate(
      {
        code,
        active: true,
        expiry: { $gte: new Date() },
      },
      {
        $set: {
          active: false,
          redeemedAt: new Date(),
        },
      },
      { new: true }
    );

    if (normalOffer) {
      return res.json({
        success: true,
        message: "Coupon redeemed successfully!",
        coupon: {
          ...normalOffer.toObject(),
          status: "Redeemed",
          customer: null,
        },
      });
    }

    const automated = await AutomatedOffer.findOne({ code });
    const normal = await Offer.findOne({ code });
    const existing = automated || normal;

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon code",
      });
    }

    if (automated?.status === "Redeemed" || (normal && !normal.active)) {
      return res.status(400).json({
        success: false,
        message: "Coupon has already been redeemed or deactivated",
      });
    }

    if (new Date(existing.expiry) < new Date()) {
      if (automated) {
        await AutomatedOffer.updateOne(
          { _id: automated._id },
          { $set: { status: "Expired" } }
        );
      }

      return res.status(400).json({
        success: false,
        message: "Coupon has expired",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Coupon is not active",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;

import express from "express";
import AutomatedOffer from "../models/AutomatedOffer.js";
import Offer from "../models/Offer.js";
import { runAutomations } from "../services/automationService.js";

const router = express.Router();

// Get automated coupons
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
      .populate("customer", "name phone marketingConsent")
      .sort({ createdAt: -1 });

    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Run automation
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
    const code = req.body.code?.trim().toUpperCase();

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required",
      });
    }

    let coupon = await AutomatedOffer.findOneAndUpdate(
      {
        code,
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
    ).populate("customer", "name phone marketingConsent");

    if (coupon) {
      return res.json({
        success: true,
        message: "Coupon redeemed successfully!",
        coupon,
      });
    }

    const normalOffer = await Offer.findOneAndUpdate(
      {
        code,
        active: true,
        expiry: { $gte: new Date() },
      },
      {
        $set: {
          active: false,
          redeemedAt: new Date(),
        },
      },
      { new: true }
    );

    if (normalOffer) {
      return res.json({
        success: true,
        message: "Coupon redeemed successfully!",
        coupon: {
          ...normalOffer.toObject(),
          status: "Redeemed",
          customer: null,
        },
      });
    }

    const automated = await AutomatedOffer.findOne({ code });
    const normal = await Offer.findOne({ code });
    const existing = automated || normal;

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon code",
      });
    }

    if (automated?.status === "Redeemed" || (normal && !normal.active)) {
      return res.status(400).json({
        success: false,
        message: "Coupon has already been redeemed or deactivated",
      });
    }

    if (new Date(existing.expiry) < new Date()) {
      if (automated) {
        await AutomatedOffer.updateOne(
          { _id: automated._id },
          { $set: { status: "Expired" } }
        );
      }

      return res.status(400).json({
        success: false,
        message: "Coupon has expired",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Coupon is not active",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
