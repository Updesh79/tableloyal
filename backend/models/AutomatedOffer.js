import mongoose from "mongoose";

const automatedOfferSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    automationType: {
      type: String,
      enum: ["Birthday", "Anniversary", "Inactive"],
      required: true,
    },
    campaignKey: {
      type: String,
      required: true,
    },
    discount: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ["Percentage", "Fixed Amount"],
      default: "Percentage",
    },
    expiry: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["Active", "Redeemed", "Expired"],
      default: "Active",
    },
  },
  { timestamps: true }
);

// Same campaign cannot generate duplicate coupons
automatedOfferSchema.index(
  { customer: 1, automationType: 1, campaignKey: 1 },
  { unique: true }
);

export default mongoose.model("AutomatedOffer", automatedOfferSchema);