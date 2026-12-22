
import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    discount: {
      type: Number,
      required: true,
      min: 1,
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
    active: {
      type: Boolean,
      default: true,
    },
    redeemedAt: {
  type: Date,
  default: null,
},
  },
  { timestamps: true }
);

export default mongoose.model("Offer", offerSchema);
