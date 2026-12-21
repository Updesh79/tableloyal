
import express from "express";
import mongoose from "mongoose";
import Offer from "../models/Offer.js";

const router = express.Router();

// GET all offers
router.get("/", async (req, res) => {
  try {
    const offers = await Offer.find().sort({ createdAt: -1 });
    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch offers" });
  }
});

// CREATE offer
router.post("/", async (req, res) => {
  try {
    const { title, code, discount, type, expiry } = req.body;

    if (!title || !code || !discount || !type || !expiry) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const amount = Number(discount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: "Invalid discount value" });
    }

    if (type === "Percentage" && amount > 100) {
      return res.status(400).json({ message: "Percentage cannot exceed 100" });
    }

    if (!["Percentage", "Fixed Amount"].includes(type)) {
      return res.status(400).json({ message: "Invalid discount type" });
    }

    const normalizedCode = code.trim().toUpperCase();

    const existing = await Offer.findOne({ code: normalizedCode });

    if (existing) {
      return res.status(409).json({ message: "Coupon code already exists" });
    }

    const offer = await Offer.create({
      title: title.trim(),
      code: normalizedCode,
      discount: amount,
      type,
      expiry,
    });

    res.status(201).json(offer);
  } catch (error) {
    res.status(500).json({ message: "Failed to create offer" });
  }
});

// UPDATE offer
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid offer ID" });
    }

    const { title, code, discount, type, expiry, active } = req.body;

    const amount = Number(discount);

    if (
      !title?.trim() ||
      !code?.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !expiry ||
      !["Percentage", "Fixed Amount"].includes(type)
    ) {
      return res.status(400).json({ message: "Invalid offer details" });
    }

    if (type === "Percentage" && amount > 100) {
      return res.status(400).json({ message: "Percentage cannot exceed 100" });
    }

    const normalizedCode = code.trim().toUpperCase();

    const duplicate = await Offer.findOne({
      code: normalizedCode,
      _id: { $ne: req.params.id },
    });

    if (duplicate) {
      return res.status(409).json({ message: "Coupon code already exists" });
    }

    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
        code: normalizedCode,
        discount: amount,
        type,
        expiry,
        active: Boolean(active),
      },
      { new: true, runValidators: true }
    );

    if (!offer) {
      return res.status(404).json({ message: "Offer not found" });
    }

    res.json(offer);
  } catch (error) {
    res.status(500).json({ message: "Failed to update offer" });
  }
});

// DELETE offer
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid offer ID" });
    }

    const offer = await Offer.findByIdAndDelete(req.params.id);

    if (!offer) {
      return res.status(404).json({ message: "Offer not found" });
    }

    res.json({ message: "Offer deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete offer" });
  }
});

export default router;
