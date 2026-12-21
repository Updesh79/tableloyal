
import mongoose from "mongoose";

const customerRewardSchema = new mongoose.Schema(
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
      trim: true,
    },

    milestone: {
      type: Number,
      required: true,
    },

    discount: {
      type: Number,
      required: true,
    },

    type: {
      type: String,
      enum: ["Percentage", "Fixed Amount"],
      required: true,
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

    redeemedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// One reward per customer per milestone
customerRewardSchema.index(
  { customer: 1, milestone: 1 },
  { unique: true }
);

export default mongoose.model("CustomerReward", customerRewardSchema);
