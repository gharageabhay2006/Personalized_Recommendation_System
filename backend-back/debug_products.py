import requests
import json
import sys

sys.stdout = open('debug_products.txt', 'w', encoding='utf-8')

base_url = "http://localhost:5000"
product_ids = [
    "69308d5d3e2ea17c78039e46", # Lemon Elderflower
    "69308d5d3e2ea17c78039e48", # Pistachio Rose
    "6927146496a5cab50b523c8e"  # Chocolate Cake (old)
]

print("Checking ordered products:")
for pid in product_ids:
    try:
        resp = requests.get(f"{base_url}/api/user/products/{pid}")
        if resp.status_code == 200:
            p = resp.json()
            print(f"ID: {pid}")
            print(f"  Name: {p.get('name')}")
            print(f"  Category: {p.get('category')}")
            print(f"  Tags: {p.get('tags')}")
        else:
            print(f"ID: {pid} - Not Found ({resp.status_code})")
    except Exception as e:
        print(f"ID: {pid} - Error: {e}")
