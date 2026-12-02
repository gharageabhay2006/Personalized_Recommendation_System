# Cake Products Seeding Script

This script adds multiple standard cake products directly to your MongoDB database.

## Prerequisites

- MongoDB installed and running
- Node.js installed
- `mongodb` npm package

## Installation

1. Install the required MongoDB driver:
```bash
npm install mongodb
```

## Configuration

Before running the script, update these variables in `seed-cakes.js` if needed:

```javascript
const MONGO_URI = 'mongodb://localhost:27017';  // Your MongoDB connection URI
const DATABASE_NAME = 'cakestalk';              // Your database name
```

## Usage

Run the script using Node.js:

```bash
node seed-cakes.js
```

## What This Script Does

The script adds **12 standard cake products** to your MongoDB database:

1. **Chocolate Truffle Cake** - Rich chocolate cake with truffle frosting
2. **Red Velvet Cake** - Classic red velvet with cream cheese frosting
3. **Black Forest Cake** - Chocolate sponge with cherries and whipped cream
4. **Vanilla Buttercream Cake** - Light vanilla cake with buttercream
5. **Strawberry Shortcake** - Fresh strawberries with whipped cream
6. **Tiramisu Cake** - Coffee-soaked layers with mascarpone
7. **Carrot Cake** - Moist carrot cake with walnuts
8. **Lemon Drizzle Cake** - Zesty lemon cake with glaze
9. **Funfetti Birthday Cake** - Colorful vanilla with sprinkles
10. **Oreo Cheesecake** - Creamy cheesecake with Oreo cookies
11. **Chocolate Fudge Cake** - Ultra-rich chocolate with ganache
12. **Pineapple Upside Down Cake** - Caramelized pineapple classic

## Product Details

Each product includes:
- **Name**: Standard cake name
- **Slug**: Auto-generated URL-friendly slug
- **Description**: Detailed product description
- **Category**: Set to "cakes"
- **Price**: Competitive pricing ($24.99 - $38.99)
- **Compare at Price**: Original price for discount display
- **Stock Quantity**: Available inventory (6-20 units)
- **Status**: Set to "active"
- **Tags**: Relevant search tags
- **Images**: Placeholder image URLs from Unsplash
- **Attributes**: Weight, serving size, and flavor information
- **Timestamps**: Created and updated timestamps

## Troubleshooting

### Error: Cannot connect to MongoDB
- Make sure MongoDB is running: `mongod` or start the MongoDB service
- Verify the connection URI is correct

### Error: Database not found
- The database will be created automatically if it doesn't exist
- Verify the database name matches your backend configuration

### Error: Permission denied
- Ensure you have write permissions to the MongoDB database
- Check MongoDB authentication settings if enabled

## Notes

- The script will not check for duplicates - running it multiple times will add duplicate products
- All products are set to "active" status by default
- Image URLs are placeholders from Unsplash - replace with actual product images
- Prices are in USD format

## Verifying the Data

After running the script, you can verify the products were added:

```bash
# Using MongoDB shell
mongosh
use cakestalk
db.products.find().pretty()

# Or count the products
db.products.countDocuments({ category: "cakes" })
```

## Integration with Backend

These products follow the exact schema defined in your API documentation:
- Compatible with `/api/user/products/` endpoint
- Ready for cart and order operations
- Includes all required fields for the frontend
