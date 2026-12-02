import requests
import json
import sys

# Redirect stdout to a file
sys.stdout = open('debug_output.txt', 'w', encoding='utf-8')

user_id = "690a0e2c72a78ccd22c60e28"
base_url = "http://localhost:5000"

print("=" * 80)
print(f"DEBUGGING RECOMMENDATIONS FOR USER: {user_id}")
print("=" * 80)

# 1. Check order history
print("\n1. CHECKING ORDER HISTORY:")
print("-" * 80)
response = requests.get(f"{base_url}/api/user/order/history", params={"user_id": user_id, "limit": 10})
orders = response.json()
print(f"Found {len(orders.get('items', []))} orders")

for idx, order in enumerate(orders.get('items', [])[:5], 1):
    print(f"\nOrder {idx}:")
    print(f"  ID: {order.get('_id')}")
    print(f"  Status: {order.get('status')}")
    print(f"  Items:")
    for item in order.get('items', []):
        print(f"    - {item.get('product_name', item.get('name', 'Unknown'))}")
        print(f"      Product ID: {item.get('product_id')}")
        print(f"      Quantity: {item.get('quantity')}")

# 2. Check recommendations
print("\n" + "=" * 80)
print("2. CHECKING PERSONALIZED RECOMMENDATIONS:")
print("-" * 80)
response = requests.get(f"{base_url}/api/user/recommend/suggest", params={
    "user_id": user_id,
    "limit": 10,
    "type": "personalized"
})
recommendations = response.json()

print(f"\nRecommendation Type: {recommendations.get('type')}")
print(f"Count: {recommendations.get('count')}")
print(f"\nTop 5 Recommendations:")

for idx, rec in enumerate(recommendations.get('recommendations', [])[:5], 1):
    product_id = rec.get('product_id')
    score = rec.get('score')
    rec_type = rec.get('type')
    
    # Get product details
    try:
        prod_response = requests.get(f"{base_url}/api/user/products/{product_id}")
        if prod_response.status_code == 200:
            product = prod_response.json()
            print(f"\n{idx}. {product.get('name')}")
            print(f"   Category: {product.get('category')}")
            print(f"   Score: {score}")
            print(f"   Type: {rec_type}")
        else:
            print(f"\n{idx}. Product {product_id} (NOT FOUND)")
            print(f"   Score: {score}")
            print(f"   Type: {rec_type}")
    except Exception as e:
        print(f"\n{idx}. Error fetching product: {e}")

# 3. Check popular recommendations for comparison
print("\n" + "=" * 80)
print("3. CHECKING POPULAR RECOMMENDATIONS (for comparison):")
print("-" * 80)
response = requests.get(f"{base_url}/api/user/recommend/suggest", params={
    "limit": 5,
    "type": "popular"
})
popular = response.json()

print(f"\nRecommendation Type: {popular.get('type')}")
print(f"Count: {popular.get('count')}")

for idx, rec in enumerate(popular.get('recommendations', [])[:5], 1):
    product_id = rec.get('product_id')
    score = rec.get('score')
    
    try:
        prod_response = requests.get(f"{base_url}/api/user/products/{product_id}")
        if prod_response.status_code == 200:
            product = prod_response.json()
            print(f"{idx}. {product.get('name')} (Category: {product.get('category')}, Score: {score})")
    except:
        print(f"{idx}. Product {product_id} (Score: {score})")

print("\n" + "=" * 80)
