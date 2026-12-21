
import express from "express";
import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Customer from "../models/Customer.js";
import Visit from "../models/Visit.js";
import CustomerReward from "../models/CustomerReward.js";

const router = express.Router();

// Register customer
router.post("/register", async (req, res) => {
  try {
    const { name, phone, dob, anniversary, marketingConsent } = req.body;

    if (!name || !phone || !dob) {
      return res.status(400).json({
        message: "Name, phone and DOB are required",
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        message: "Enter a valid 10-digit mobile number",
      });
    }

    const existingCustomer = await Customer.findOne({ phone });

    if (existingCustomer) {
      return res.status(409).json({
        message: "This mobile number is already registered",
      });
    }

    const customer = await Customer.create({
      name,
      phone,
      dob,
      anniversary: anniversary || null,
      marketingConsent: Boolean(marketingConsent),
    });

    res.status(201).json({
      message: "Customer registered successfully",
      customer,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all customers
router.get("/", async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Customer check-in with automatic reward generation
router.post("/:id/check-in", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    const customer = await Customer.findById(id);

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    const visit = await Visit.create({
      customer: customer._id,
    });

    customer.totalVisits += 1;
    customer.lastVisitAt = visit.visitedAt;

    await customer.save();

    let generatedReward = null;
    const totalVisits = customer.totalVisits;

    if (totalVisits % 5 === 0) {
      const existingReward = await CustomerReward.findOne({
        customer: customer._id,
        milestone: totalVisits,
      });

      if (existingReward) {
        generatedReward = existingReward;
      } else {
        const isTenVisitReward = totalVisits % 10 === 0;

        const discount = isTenVisitReward ? 100 : 10;
        const type = isTenVisitReward
          ? "Fixed Amount"
          : "Percentage";

        const title = isTenVisitReward
          ? `₹100 Reward - ${totalVisits} Visits`
          : `10% Reward - ${totalVisits} Visits`;

        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);

        const code =
          `TL${totalVisits}-` +
          randomBytes(4).toString("hex").toUpperCase();

        generatedReward = await CustomerReward.create({
          customer: customer._id,
          title,
          code,
          milestone: totalVisits,
          discount,
          type,
          expiry,
        });
      }
    }

    res.status(201).json({
      message: "Customer visit recorded successfully",
      totalVisits: customer.totalVisits,
      lastVisitAt: customer.lastVisitAt,
      visit,
      generatedReward,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A reward for this visit milestone already exists.",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
});

// Get rewards of a customer
router.get("/:id/rewards", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    const customer = await Customer.findById(id);

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    const rewards = await CustomerReward.find({
      customer: customer._id,
    }).sort({ createdAt: -1 });

    res.json({
      customerName: customer.name,
      rewards,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

export default router;
