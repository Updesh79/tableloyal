import cron from "node-cron";
import { randomBytes } from "crypto";

import Customer from "../models/Customer.js";
import AutomatedOffer from "../models/AutomatedOffer.js";

const generateCouponCode = (prefix) => {
  return `${prefix}-${randomBytes(4).toString("hex").toUpperCase()}`;
};

const getIndiaDate = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};

  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
  };
};

const isSameDate = (date, month, day) => {
  if (!date) return false;

  const parsedDate = new Date(date);

  return (
    parsedDate.getUTCMonth() + 1 === month &&
    parsedDate.getUTCDate() === day
  );
};

const createCoupon = async ({
  customer,
  automationType,
  campaignKey,
  discount,
  title,
}) => {
  try {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 7);

    const prefixes = {
      Birthday: "BDAY",
      Anniversary: "ANN",
      Inactive: "BACK",
    };

    await AutomatedOffer.create({
      customer: customer._id,
      title,
      code: generateCouponCode(prefixes[automationType]),
      automationType,
      campaignKey,
      discount,
      type: "Percentage",
      expiry,
    });

    console.log(
      `${automationType} coupon generated for ${customer.name}`
    );
  } catch (error) {
    if (error.code === 11000) {
      console.log(
        `Duplicate ${automationType} campaign skipped for ${customer.name}`
      );
      return;
    }

    console.error(
      `Coupon error for ${customer.name}:`,
      error.message
    );
  }
};

export const runAutomations = async () => {
  console.log("Running TableLoyal automations...");

  const today = getIndiaDate();

  try {
    const customers = await Customer.find();

    for (const customer of customers) {
      // Birthday automation
      if (isSameDate(customer.dob, today.month, today.day)) {
        await createCoupon({
          customer,
          automationType: "Birthday",
          campaignKey: `birthday-${today.year}`,
          discount: 10,
          title: "Birthday Special - 10% OFF",
        });
      }

      // Anniversary automation
      if (
        customer.anniversary &&
        isSameDate(customer.anniversary, today.month, today.day)
      ) {
        await createCoupon({
          customer,
          automationType: "Anniversary",
          campaignKey: `anniversary-${today.year}`,
          discount: 15,
          title: "Anniversary Special - 15% OFF",
        });
      }

      // Inactive customer automation
      const lastActivity = customer.lastVisitAt || customer.createdAt;

      if (lastActivity) {
        const inactiveDays =
          (Date.now() - new Date(lastActivity).getTime()) /
          (1000 * 60 * 60 * 24);

        if (inactiveDays >= 30) {
          const activityKey = new Date(lastActivity)
            .toISOString()
            .slice(0, 10);

          await createCoupon({
            customer,
            automationType: "Inactive",
            campaignKey: `inactive-${activityKey}`,
            discount: 10,
            title: "We Miss You - 10% OFF",
          });
        }
      }
    }

    console.log("TableLoyal automations completed.");
  } catch (error) {
    console.error("Automation service error:", error.message);
  }
};

export const startAutomationScheduler = () => {
  cron.schedule(
    "0 9 * * *",
    () => {
      runAutomations();
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Automation scheduler started: Daily at 9 AM IST");
};