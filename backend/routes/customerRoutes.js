
import express from "express";
import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import Visit from "../models/Visit.js";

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

// Customer check-in / record visit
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

    res.status(201).json({
      message: "Customer visit recorded successfully",
      totalVisits: customer.totalVisits,
      lastVisitAt: customer.lastVisitAt,
      visit,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

export default router;
