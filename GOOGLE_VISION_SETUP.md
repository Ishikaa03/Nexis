# Google Cloud Vision API Setup Guide

Your receipt scanner has been updated to use **Google Cloud Vision API** instead of Claude. Google Vision has a free tier (1000 calls/month) and uses OCR to extract text from receipts.

## Setup Steps

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account (create one if needed)
3. Click the project dropdown at the top and select **"NEW PROJECT"**
4. Enter a project name (e.g., "Nexis Receipt Scanner")
5. Click **CREATE**

### 2. Enable the Vision API

1. In the Cloud Console, go to **APIs & Services** → **Library**
2. Search for **"Cloud Vision API"**
3. Click on it and click the **ENABLE** button
4. Wait a moment for it to enable

### 3. Create a Service Account

1. Go to **APIs & Services** → **Credentials**
2. Click **+ CREATE CREDENTIALS** button
3. Select **Service Account**
4. Fill in the details:
   - Service account name: `nexis-receipt-scanner`
   - Description: `Service account for receipt OCR scanning`
5. Click **CREATE AND CONTINUE**
6. On the roles page, select **Basic** → **Editor** (for simplicity)
7. Click **CONTINUE**
8. Click **CREATE KEY** on the final step
9. Choose **JSON** format
10. A JSON file will download - **save this somewhere safe**

### 4. Add Credentials to Your Project

1. Place the downloaded JSON file in your project root directory
2. Rename it to `gcloud-key.json` (or any name you prefer)
3. **⚠️ Important:** Add it to `.gitignore` to prevent accidentally committing it

```bash
# In your .gitignore
gcloud-key.json
```

### 5. Set Environment Variable

Add this to your `.env.local` file:

```env
GOOGLE_APPLICATION_CREDENTIALS=gcloud-key.json
```

### 6. Test It Out

1. Run your app: `npm run dev`
2. Try scanning a receipt using the "Scan Receipt with AI" button
3. Google Vision will extract text and the app will parse:
   - Amount
   - Date
   - Merchant name
   - Category (automatically detected)

## How It Works

1. **Image Upload**: User selects a receipt image
2. **Text Detection**: Google Vision API extracts all text from the image
3. **Parsing**: The extracted text is parsed using regex and heuristics to find:
   - **Amount**: Looks for currency amounts (e.g., "$25.99", "€15.50")
   - **Date**: Extracts dates in common formats
   - **Merchant**: Gets the business name from the receipt
   - **Category**: Automatically categorizes (groceries, food, transportation, etc.)
4. **Form Population**: Extracted data fills the transaction form

## Categories Supported

The receipt parser automatically detects these categories:
- 🛒 **Groceries**: Supermarkets, markets, grocery stores
- 🍽️ **Food**: Restaurants, cafes, food delivery
- 🚗 **Transportation**: Gas, parking, rides, public transit
- 💡 **Utilities**: Electric, water, internet, phone bills
- 🎬 **Entertainment**: Movies, theaters, concerts, games
- 🛍️ **Shopping**: Retail stores, malls
- 🏥 **Healthcare**: Pharmacies, doctors, hospitals

If no category matches, it defaults to "other-expense".

## Free Tier Limits

- **1,000 requests per month** (free tier)
- If you exceed this, you'll need to enable billing
- For most personal use, this is more than enough

## Troubleshooting

### "Google Cloud credentials not configured"
- Make sure `GOOGLE_APPLICATION_CREDENTIALS` is set in `.env.local`
- Verify the path to your JSON key file is correct

### "Could not extract text from receipt"
- The image might be too blurry or low quality
- Try a clearer photo with better lighting
- Make sure the receipt text is legible

### "Could not extract amount/date"
- The receipt format might be unusual
- Try cropping the image to focus on the relevant parts
- Make sure the amount and date are clearly visible

## Security Notes

⚠️ **Never commit your `gcloud-key.json` file to version control!**
- Add it to `.gitignore`
- This file contains credentials that should stay private
- If accidentally committed, regenerate the service account key immediately

## See Also

- [Google Cloud Vision API Documentation](https://cloud.google.com/vision/docs)
- [Service Account Setup Guide](https://cloud.google.com/docs/authentication/getting-started)
- [Vision API Pricing](https://cloud.google.com/vision/pricing)
