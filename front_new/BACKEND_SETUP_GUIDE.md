# Backend Configuration Guide

## Quick Setup Instructions

Since I don't have direct access to the backend directory, here's exactly what you need to do:

### Step 1: Update Backend Environment Configuration

**Navigate to your backend:**
```bash
cd D:\CAKESTALK\backend-back
```

**Find and edit the `.env` file** (create it if it doesn't exist):

```env
# MongoDB Connection - CRITICAL: Use 'cakestalk' database
MONGO_URI=mongodb://localhost:27017/cakestalk
MONGODB_URI=mongodb://localhost:27017/cakestalk
DATABASE_URL=mongodb://localhost:27017/cakestalk

# Server Configuration
PORT=5000
NODE_ENV=development

# Add any other existing variables below
```

**Important**: The database name MUST be `cakestalk` - this is where we seeded the 12 products!

---

### Step 2: Start/Restart Backend Server

```bash
# In D:\CAKESTALK\backend-back directory

# Install dependencies (if needed)
npm install

# Start the backend
npm start
# OR
npm run dev
```

---

### Step 3: Verify Backend is Working

**Test 1: Health Check**
Open browser to: `http://localhost:5000/health`

Should see: `{"status": "ok"}`

**Test 2: Products API**
Open browser to: `http://localhost:5000/api/user/products/`

Should see JSON with 12 products including:
- Chocolate Truffle Cake
- Red Velvet Cake
- Black Forest Cake
- etc.

---

### Step 4: Refresh Frontend

Once backend is running:
1. Go to `http://localhost:5173/products`
2. Press Ctrl+Shift+R (hard refresh)
3. You should now see all 12 products! 🎉

---

## Alternative: If Backend Uses Different Config

If your backend doesn't use `.env`, look for:
- `config/database.js`
- `config/db.js`
- `server.js` or `index.js` (MongoDB connection might be hardcoded)

Update the MongoDB URI to: `mongodb://localhost:27017/cakestalk`

---

## Need Help?

If you encounter any issues:
1. Share the backend's `package.json` file
2. Share any error messages from the backend console
3. Let me know if you can grant me workspace access to the backend directory

Then I can provide more specific help!
