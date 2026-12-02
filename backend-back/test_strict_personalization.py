import requests
import time
import random
from app import create_app
from models.product_model import get_collection as get_product_collection, normalize_product_payload
from models.recommend_model import get_collection as get_recommend_collection, new_recommend_document

API_BASE = "http://localhost:5000"

def setup_test_data(app):
    """
    Sets up:
    1. 'Chocolate' products (Group A)
    2. 'Fruit' products (Group B)
    3. Makes Group B extremely popular globally.
    """
    with app.app_context():
        db = app.db
        prod_col = get_product_collection(db)
        rec_col = get_recommend_collection(db)
        
        # Clean up existing test products to avoid confusion
        prod_col.delete_many({"tags": "TEST_STRICT"})
        rec_col.delete_many({"user_id": {"$regex": "^TEST_POPULAR_USER_"}})

        # 1. Create Group A: Chocolate Items (User's interest)
        choco_ids = []
        for i in range(5):
            payload = {
                "name": f"Test Chocolate Cake {i}",
                "description": "Rich dark chocolate cake",
                "category": "Chocolate",
                "price": 20.0,
                "status": "active",
                "tags": ["chocolate", "sweet", "TEST_STRICT"],
                "images": []
            }
            res = prod_col.insert_one(normalize_product_payload(payload))
            choco_ids.append(str(res.inserted_id))
            
        # 2. Create Group B: Fruit Items (Global Popularity)
        fruit_ids = []
        for i in range(5):
            payload = {
                "name": f"Test Fruit Salad {i}",
                "description": "Healthy fruit salad with melon and berries",
                "category": "Fruit",
                "price": 15.0,
                "status": "active",
                "tags": ["fruit", "healthy", "TEST_STRICT"],
                "images": []
            }
            res = prod_col.insert_one(normalize_product_payload(payload))
            fruit_ids.append(str(res.inserted_id))

        print(f"Created {len(choco_ids)} Chocolate items and {len(fruit_ids)} Fruit items.")

        # 3. Make Fruit items EXTREMELY popular
        # Simulate 100 purchases for EACH fruit item from random users
        print("Simulating global popularity for Fruit items...")
        bulk_ops = []
        for fid in fruit_ids:
            for _ in range(50): # 50 interactions per fruit item
                doc = new_recommend_document(
                    user_id=f"TEST_POPULAR_USER_{random.randint(1000, 9999)}",
                    product_id=fid,
                    event="purchase" # High weight event
                )
                bulk_ops.append(doc)
        
        if bulk_ops:
            rec_col.insert_many(bulk_ops)
            print(f"Inserted {len(bulk_ops)} interaction records to boost Fruit popularity.")
            
        return choco_ids, fruit_ids

def test_strict_personalization():
    app = create_app()
    
    print("\n--- Setting up Test Environment ---")
    choco_ids, fruit_ids = setup_test_data(app)
    
    target_user_id = "TEST_CHOCO_LOVER_USER"
    
    # 4. Simulate Target User History: ONLY interacts with ONE Chocolate item
    # This user has NEVER touched a Fruit item.
    print(f"\n--- Simulating History for {target_user_id} ---")
    print("User buys ONLY 'Test Chocolate Cake 0'")
    
    # We use the track endpoint to simulate real behavior or insert directly
    # Let's insert directly to be fast and sure
    with app.app_context():
        rec_col = get_recommend_collection(app.db)
        # Clear this user's history first
        rec_col.delete_many({"user_id": target_user_id})
        
        # User buys the first chocolate cake
        rec_col.insert_one(new_recommend_document(
            user_id=target_user_id,
            product_id=choco_ids[0],
            event="purchase"
        ))
        
    # Wait for DB consistency if needed (usually immediate for local mongo)
    time.sleep(1)

    # 5. Request Recommendations
    print(f"\n--- Requesting Recommendations for {target_user_id} ---")
    response = requests.get(f"{API_BASE}/api/user/recommend/suggest", params={
        "user_id": target_user_id,
        "limit": 10,
        "type": "personalized"
    })
    
    if response.status_code != 200:
        print(f"Error: {response.status_code} - {response.text}")
        return

    data = response.json()
    recs = data.get('recommendations', [])
    
    print(f"Received {len(recs)} recommendations.")
    
    # 6. Analyze Results
    # We expect mostly Chocolate items.
    # We expect NO Fruit items (or they should be at the very bottom if TF-IDF matches 'sweet' or something, but likely 0 score if strict)
    
    choco_count = 0
    fruit_count = 0
    
    print("\nTop Recommendations:")
    for i, rec in enumerate(recs):
        pid = rec['product_id']
        score = rec['score']
        
        is_choco = pid in choco_ids
        is_fruit = pid in fruit_ids
        
        type_str = "OTHER"
        if is_choco: 
            type_str = "CHOCOLATE (Relevant)"
            choco_count += 1
        elif is_fruit: 
            type_str = "FRUIT (Irrelevant Popular)"
            fruit_count += 1
            
        print(f"{i+1}. {pid} - Score: {score:.4f} [{type_str}]")

    print("\n--- Verdict ---")
    if choco_count > 0 and fruit_count == 0:
        print("PASS: System recommended relevant items and completely ignored irrelevant popular items.")
    elif choco_count > fruit_count:
        print("PASS (Soft): System prioritized relevant items, but some popular items leaked through (check scores).")
    else:
        print("FAIL: System recommended irrelevant popular items over user history.")

if __name__ == "__main__":
    test_strict_personalization()
