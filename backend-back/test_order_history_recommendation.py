import requests
import json
import time
from app import create_app
from models.order_model import new_order_document, get_collection as get_order_collection
from models.product_model import get_collection as get_product_collection

API_BASE = "http://localhost:5000"

def test_order_history_recommendation():
    print("Setting up test data...")
    app = create_app()
    
    user_id = "test_user_history_123"
    
    with app.app_context():
        db = app.db
        
        # 1. Get a specific product (e.g., a "Cake")
        product_col = get_product_collection(db)
        cake_product = product_col.find_one({"category": "cakes"})
        if not cake_product:
            print("No cake product found. Please seed products first.")
            return

        cake_id = str(cake_product['_id'])
        cake_name = cake_product['name']
        print(f"Selected product for history: {cake_name} (ID: {cake_id})")

        # 2. Create an order for this user with this product
        # We do NOT use the track endpoint. We insert directly into orders to simulate past history.
        order_col = get_order_collection(db)
        
        # Clean up previous test data
        order_col.delete_many({"user_id": user_id})
        
        order_doc = new_order_document(
            user_id=user_id,
            items=[{
                "product_id": cake_id,
                "name": cake_name,
                "price": cake_product.get('price', 10),
                "qty": 1
            }],
            total_items=1,
            total_amount=cake_product.get('price', 10),
            status="Completed"
        )
        order_col.insert_one(order_doc)
        print(f"Inserted past order for user {user_id}")

    # 3. Request recommendations
    print("Requesting recommendations...")
    # Give a small delay just in case (though DB write should be immediate)
    time.sleep(1)
    
    response = requests.get(f"{API_BASE}/api/user/recommend/suggest", params={
        "user_id": user_id,
        "limit": 5,
        "type": "personalized"
    })
    
    if response.status_code != 200:
        print(f"Error: {response.status_code} - {response.text}")
        return

    data = response.json()
    recommendations = data.get('recommendations', [])
    rec_type = data.get('type')
    
    print(f"Recommendation Type: {rec_type}")
    print(f"Count: {len(recommendations)}")
    
    if rec_type != 'personalized':
        print("FAILURE: Expected personalized recommendations, got popular.")
        # This might happen if the logic fails to find the order or products
    else:
        print("SUCCESS: Got personalized recommendations.")
        
    for rec in recommendations:
        print(f" - {rec.get('product_id')} (Score: {rec.get('score')})")

    # Verify that we got results and they are personalized
    if len(recommendations) > 0 and rec_type == 'personalized':
        print("\nTest PASSED: Order history influenced recommendations.")
    else:
        print("\nTest FAILED: Did not get personalized recommendations based on order history.")

if __name__ == "__main__":
    test_order_history_recommendation()
