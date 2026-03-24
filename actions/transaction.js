"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

const serializeAmount = (obj) => ({
  ...obj,
  amount: obj.amount.toNumber(),
});

// Create Transaction
export async function createTransaction(data) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const account = await db.account.findUnique({
      where: {
        id: data.accountId,
        userId: user.id,
      },
    });

    if (!account) {
      throw new Error("Account not found");
    }

    // Calculate new balance
    const balanceChange = data.type === "EXPENSE" ? -data.amount : data.amount;
    const newBalance = account.balance.toNumber() + balanceChange;

    // Create transaction and update account balance
    const transaction = await db.$transaction(async (tx) => {
      const newTransaction = await tx.transaction.create({
        data: {
          ...data,
          userId: user.id,
          nextRecurringDate:
            data.isRecurring && data.recurringInterval
              ? calculateNextRecurringDate(data.date, data.recurringInterval)
              : null,
        },
      });

      await tx.account.update({
        where: { id: data.accountId },
        data: { balance: newBalance },
      });

      return newTransaction;
    });

    revalidatePath("/dashboard");
    revalidatePath(`/account/${transaction.accountId}`);

    return { success: true, data: serializeAmount(transaction) };
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function getTransaction(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const transaction = await db.transaction.findUnique({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!transaction) throw new Error("Transaction not found");

  return serializeAmount(transaction);
}

export async function updateTransaction(id, data) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    // Get original transaction to calculate balance change
    const originalTransaction = await db.transaction.findUnique({
      where: {
        id,
        userId: user.id,
      },
      include: {
        account: true,
      },
    });

    if (!originalTransaction) throw new Error("Transaction not found");

    // Calculate balance changes
    const oldBalanceChange =
      originalTransaction.type === "EXPENSE"
        ? -originalTransaction.amount.toNumber()
        : originalTransaction.amount.toNumber();

    const newBalanceChange =
      data.type === "EXPENSE" ? -data.amount : data.amount;

    const netBalanceChange = newBalanceChange - oldBalanceChange;

    // Update transaction and account balance in a transaction
    const transaction = await db.$transaction(async (tx) => {
      const updated = await tx.transaction.update({
        where: {
          id,
          userId: user.id,
        },
        data: {
          ...data,
          nextRecurringDate:
            data.isRecurring && data.recurringInterval
              ? calculateNextRecurringDate(data.date, data.recurringInterval)
              : null,
        },
      });

      // Update account balance
      await tx.account.update({
        where: { id: data.accountId },
        data: {
          balance: {
            increment: netBalanceChange,
          },
        },
      });

      return updated;
    });

    revalidatePath("/dashboard");
    revalidatePath(`/account/${data.accountId}`);

    return { success: true, data: serializeAmount(transaction) };
  } catch (error) {
    throw new Error(error.message);
  }
}

// Get User Transactions
export async function getUserTransactions(query = {}) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const transactions = await db.transaction.findMany({
      where: {
        userId: user.id,
        ...query,
      },
      include: {
        account: true,
      },
      orderBy: {
        date: "desc",
      },
    });

    return { success: true, data: transactions };
  } catch (error) {
    throw new Error(error.message);
  }
}

// Scan Receipt
export async function scanReceipt(fileData) {
  try {
    if (!process.env.GOOGLE_OCR_API_KEY) {
      throw new Error(
        "Google Vision API key is not configured. Please add GOOGLE_OCR_API_KEY to your .env file."
      );
    }

    // Extract base64 string from data URL
    const base64String = fileData.base64.split(",")[1];

    if (!base64String) {
      throw new Error("Invalid image data format");
    }

    // Call Google Vision API using REST endpoint
    const response = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_OCR_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64String,
              },
              features: [
                {
                  type: "TEXT_DETECTION",
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        `Google Vision API error: ${error.error?.message || "Unknown error"}`
      );
    }

    const result = await response.json();

    if (!result.responses || !result.responses[0].textAnnotations) {
      throw new Error(
        "Could not extract text from receipt. Please ensure the image is clear and shows a valid receipt."
      );
    }

    // Combine all detected text
    const fullText = result.responses[0].textAnnotations
      .map((text) => text.description)
      .join("\n")
      .toLowerCase();

    // Parse receipt information from extracted text
    const receiptData = parseReceiptText(fullText);

    // Validate required fields
    if (!receiptData.amount || !receiptData.date) {
      throw new Error(
        "Could not extract amount and date from receipt. Please ensure it shows a clear total amount and date."
      );
    }

    return {
      amount: parseFloat(receiptData.amount),
      date: receiptData.date,
      description: receiptData.description || "Receipt",
      category: receiptData.category || "other-expense",
      merchantName: receiptData.merchantName || "",
    };
  } catch (error) {
    console.error("Error scanning receipt:", error.message);

    // Provide helpful error messages
    if (error.message.includes("API key")) {
      throw new Error(
        "Google Vision API key is invalid or missing. Make sure GOOGLE_OCR_API_KEY is set in your .env file."
      );
    }

    throw error;
  }
}

// Helper function to parse receipt text using regex and heuristics
function parseReceiptText(fullText) {
  const result = {
    amount: null,
    date: null,
    description: "",
    merchantName: "",
    category: "other-expense",
  };

  // Extract amount - look for currency patterns or common total labels
  const amountPatterns = [
    /(?:total|amount|price|balance|due)[\s:]*[\$£€₹]?\s*(\d+[.,]\d{2})/i,
    /[\$£€₹]\s*(\d+[.,]\d{2})/,
    /(\d+[.,]\d{2})\s*(?:usd|gbp|eur|inr)/i,
  ];

  for (const pattern of amountPatterns) {
    const match = fullText.match(pattern);
    if (match) {
      result.amount = match[1].replace(",", ".");
      break;
    }
  }

  // Extract date - look for common date patterns
  const datePatterns = [
    /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/,
    /(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})/,
    /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-]*(\d{1,2})[,\s]*(\d{2,4})/i,
  ];

  for (const pattern of datePatterns) {
    const match = fullText.match(pattern);
    if (match) {
      try {
        const dateStr = match[0];
        const dateObj = new Date(dateStr);
        // Validate if it's a reasonable date (not in future and not too far in past)
        const now = new Date();
        const maxAge = 365 * 24 * 60 * 60 * 1000; // 1 year
        if (
          dateObj <= now &&
          now.getTime() - dateObj.getTime() < maxAge &&
          dateObj.getTime() === dateObj.getTime()
        ) {
          result.date = dateObj;
          break;
        }
      } catch (e) {
        // Continue to next pattern if date parsing fails
      }
    }
  }

  // If no date found, use today's date
  if (!result.date) {
    result.date = new Date();
  }

  // Extract merchant name (usually first line or near top)
  const lines = fullText.split("\n").filter((l) => l.trim());
  if (lines.length > 0) {
    result.merchantName = lines[0].substring(0, 50).trim();
  }

  // Set description and category based on merchant/content
  result.description = result.merchantName || "Receipt";
  result.category = categorizeReceipt(fullText);

  return result;
}

// Helper function to categorize receipt based on content
function categorizeReceipt(text) {
  const categoryKeywords = {
    groceries: [
      "grocery",
      "supermarket",
      "market",
      "trader",
      "whole foods",
      "safeway",
      "kroger",
    ],
    food: [
      "restaurant",
      "cafe",
      "pizza",
      "burger",
      "coffee",
      "diner",
      "food",
      "delivery",
    ],
    transportation: [
      "gas",
      "fuel",
      "parking",
      "uber",
      "lyft",
      "taxi",
      "transit",
      "metro",
    ],
    utilities: ["electric", "water", "gas bill", "internet", "phone"],
    entertainment: ["movie", "cinema", "theater", "game", "concert", "ticket"],
    shopping: ["store", "mall", "walmart", "target", "costco", "retail"],
    healthcare: ["pharmacy", "doctor", "hospital", "clinic", "medical"],
  };

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return category;
    }
  }

  return "other-expense";
}

// Helper function to calculate next recurring date
function calculateNextRecurringDate(startDate, interval) {
  const date = new Date(startDate);

  switch (interval) {
    case "DAILY":
      date.setDate(date.getDate() + 1);
      break;
    case "WEEKLY":
      date.setDate(date.getDate() + 7);
      break;
    case "MONTHLY":
      date.setMonth(date.getMonth() + 1);
      break;
    case "YEARLY":
      date.setFullYear(date.getFullYear() + 1);
      break;
  }

  return date;
}