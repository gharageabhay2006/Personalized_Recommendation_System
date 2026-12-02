import random
from app import create_app
from models.product_model import normalize_product_payload, get_collection

def reset_and_seed_products():
    app = create_app()
    with app.app_context():
        db = app.db
        collection = get_collection(db)
        
        # 1. Remove ALL existing products
        print("Removing all existing products...")
        result = collection.delete_many({})
        print(f"Deleted {result.deleted_count} products.")
        
        # 2. Define 10 NEW products
        new_products = [
            {
                "name": "Midnight Velvet Cake",
                "description": "A luxurious dark chocolate cake with velvety cream cheese frosting and edible gold dust.",
                "category": "Premium Cakes",
                "price": 45.00,
                "tags": ["chocolate", "premium", "dark chocolate", "gold"],
                "image": "https://placehold.co/600x400?text=Midnight+Velvet"
            },
            {
                "name": "Berry Bliss Cheesecake",
                "description": "No-bake cheesecake topped with a mountain of fresh raspberries, blueberries, and strawberries.",
                "category": "Cheesecakes",
                "price": 38.00,
                "tags": ["cheesecake", "berries", "fresh", "fruit"],
                "image": "https://placehold.co/600x400?text=Berry+Bliss"
            },
            {
                "name": "Salted Caramel Crunch",
                "description": "Vanilla sponge layered with salted caramel sauce and crunchy honeycomb pieces.",
                "category": "Cakes",
                "price": 32.00,
                "tags": ["caramel", "crunchy", "salted caramel", "sweet"],
                "image": "https://placehold.co/600x400?text=Salted+Caramel"
            },
            {
                "name": "Matcha Green Tea Cake",
                "description": "Delicate Japanese matcha sponge cake with white chocolate ganache.",
                "category": "Exotic Cakes",
                "price": 40.00,
                "tags": ["matcha", "green tea", "japanese", "exotic"],
                "image": "https://placehold.co/600x400?text=Matcha+Cake"
            },
            {
                "name": "Lemon Elderflower Cake",
                "description": "Zesty lemon cake infused with elderflower syrup, inspired by royal weddings.",
                "category": "Cakes",
                "price": 35.00,
                "tags": ["lemon", "elderflower", "floral", "citrus"],
                "image": "https://placehold.co/600x400?text=Lemon+Elderflower"
            },
            {
                "name": "Opera Cake",
                "description": "Classic French cake with layers of almond sponge, coffee syrup, and chocolate ganache.",
                "category": "Classic Cakes",
                "price": 42.00,
                "tags": ["coffee", "chocolate", "french", "classic"],
                "image": "https://placehold.co/600x400?text=Opera+Cake"
            },
            {
                "name": "Pistachio Rose Cake",
                "description": "Nutty pistachio cake paired with fragrant rosewater buttercream.",
                "category": "Premium Cakes",
                "price": 48.00,
                "tags": ["pistachio", "rose", "nutty", "premium"],
                "image": "https://placehold.co/600x400?text=Pistachio+Rose"
            },
            {
                "name": "Coconut Lime Zest",
                "description": "Tropical coconut cake with a tangy lime curd filling.",
                "category": "Cakes",
                "price": 30.00,
                "tags": ["coconut", "lime", "tropical", "zesty"],
                "image": "https://placehold.co/600x400?text=Coconut+Lime"
            },
            {
                "name": "Tiramisu Layer Cake",
                "description": "Coffee-soaked sponge layers with mascarpone cream and cocoa dusting.",
                "category": "Cakes",
                "price": 36.00,
                "tags": ["coffee", "tiramisu", "italian", "dessert"],
                "image": "https://placehold.co/600x400?text=Tiramisu+Layer"
            },
            {
                "name": "Rainbow Confetti Cake",
                "description": "Fun vanilla cake with colorful confetti sprinkles inside and out.",
                "category": "Kids Cakes",
                "price": 28.00,
                "tags": ["rainbow", "confetti", "kids", "fun"],
                "image": "https://placehold.co/600x400?text=Rainbow+Confetti"
            }
        ]

        print(f"Seeding {len(new_products)} new products...")

        for p in new_products:
            payload = {
                "name": p["name"],
                "description": p["description"],
                "category": p["category"],
                "price": p["price"],
                "compare_at_price": p["price"] + 5.0,
                "stock_qty": random.randint(20, 50),
                "status": "active",
                "images": [
                    {
                        "url": p["image"],
                        "alt": p["name"],
                        "is_primary": True
                    }
                ],
                "tags": p["tags"],
                "attributes": {
                    "weight": "1kg",
                    "eggless": random.choice([True, False])
                }
            }
            
            doc = normalize_product_payload(payload)
            result = collection.insert_one(doc)
            print(f"Inserted: {p['name']}")

        print("Reset and seeding completed successfully.")

if __name__ == "__main__":
    reset_and_seed_products()
