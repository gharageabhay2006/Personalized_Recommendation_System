import random
from app import create_app
from models.product_model import normalize_product_payload, get_collection

def seed_products():
    app = create_app()
    with app.app_context():
        db = app.db
        collection = get_collection(db)
        
        cake_varieties = [
            ("Chocolate Truffle Cake", "Rich chocolate layer cake with truffle frosting", "cakes", 25.00),
            ("Red Velvet Cake", "Classic red velvet cake with cream cheese frosting", "cakes", 30.00),
            ("Black Forest Cake", "Layers of chocolate sponge, whipped cream, and cherries", "cakes", 28.00),
            ("Pineapple Cake", "Fresh cream cake with pineapple chunks", "cakes", 22.00),
            ("Vanilla Bean Cake", "Light and fluffy vanilla cake with buttercream", "cakes", 20.00),
            ("Strawberry Shortcake", "Sponge cake with fresh strawberries and whipped cream", "cakes", 26.00),
            ("Butterscotch Cake", "Crunchy butterscotch praline with caramel icing", "cakes", 24.00),
            ("Lemon Blueberry Cake", "Zesty lemon cake with fresh blueberries", "cakes", 27.00),
            ("Carrot Cake", "Spiced carrot cake with walnuts and cream cheese frosting", "cakes", 29.00),
            ("Coffee Walnut Cake", "Coffee infused cake with crunchy walnuts", "cakes", 25.00),
            ("Oreo Cheesecake", "Creamy cheesecake with Oreo cookie crust", "cheesecakes", 35.00),
            ("Mango Mousse Cake", "Light mango mousse on a sponge base", "cakes", 32.00),
            ("Fruit Cake", "Traditional fruit cake with dried fruits and nuts", "cakes", 18.00),
            ("Tiramisu Cake", "Coffee-flavoured Italian dessert cake", "cakes", 34.00),
            ("White Forest Cake", "White chocolate sponge with cherries and cream", "cakes", 28.00),
            ("Rasmalai Cake", "Fusion cake with Indian Rasmalai flavors", "fusion", 36.00),
            ("Hazelnut Praline Cake", "Chocolate cake with hazelnut praline filling", "cakes", 38.00),
            ("Rainbow Cake", "Multi-colored layers with vanilla frosting", "cakes", 40.00),
            ("Chocolate Fudge Cake", "Dense and gooey chocolate fudge cake", "cakes", 30.00),
            ("Blueberry Cheesecake", "Baked cheesecake topped with blueberry compote", "cheesecakes", 35.00)
        ]

        print(f"Starting to seed {len(cake_varieties)} products...")

        for name, desc, category, price in cake_varieties:
            # Check if product already exists to avoid duplicates if run multiple times
            # We check by slug or name. normalize_product_payload generates slug from name.
            # But here we can just check by name for simplicity before insertion.
            if collection.find_one({"name": name}):
                print(f"Skipping {name} (already exists)")
                continue

            payload = {
                "name": name,
                "description": desc,
                "category": category,
                "price": price,
                "compare_at_price": price + 5.0, # Fake discount
                "stock_qty": random.randint(10, 100),
                "status": "active",
                "images": [
                    {
                        "url": "https://placehold.co/600x400?text=" + name.replace(" ", "+"),
                        "alt": name,
                        "is_primary": True
                    }
                ],
                "tags": ["cake", "sweet", "dessert", category],
                "attributes": {
                    "weight": "1kg",
                    "eggless": random.choice([True, False])
                }
            }
            
            doc = normalize_product_payload(payload)
            result = collection.insert_one(doc)
            print(f"Inserted {name} with ID: {result.inserted_id}")

        print("Seeding completed successfully.")

if __name__ == "__main__":
    seed_products()
