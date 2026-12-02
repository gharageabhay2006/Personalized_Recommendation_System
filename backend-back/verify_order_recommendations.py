#!/usr/bin/env python3
"""
Script to verify that recommendations are based on user order history.
"""

import requests
import json
from typing import Dict, Any, List

API_BASE = "http://localhost:5000"

def get_user_orders(user_id: str) -> List[Dict[str, Any]]:
    """Get all orders for a user."""
    url = f"{API_BASE}/api/user/order/history"
    params = {"user_id": user_id, "limit": 100}
    
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        return data.get("items", [])
    except Exception as e:
        print(f"Error fetching orders: {e}")
        return []

def get_product_details(product_id: str) -> Dict[str, Any]:
    """Get product details."""
    url = f"{API_BASE}/api/user/products/{product_id}"
    
    try:
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            return response.json()
        return {}
    except Exception as e:
        print(f"Error fetching product {product_id}: {e}")
        return {}

def get_recommendations(user_id: str, limit: int = 10) -> List[Dict[str, Any]]:
    """Get personalized recommendations for a user."""
    url = f"{API_BASE}/api/user/recommend/suggest"
    params = {"user_id": user_id, "limit": limit, "type": "personalized"}
    
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        return data.get("recommendations", [])
    except Exception as e:
        print(f"Error fetching recommendations: {e}")
        return []

def analyze_user_recommendations(user_id: str):
    """Analyze a user's recommendations based on their order history."""
    print(f"\n{'='*80}")
    print(f"ANALYZING RECOMMENDATIONS FOR USER: {user_id}")
    print(f"{'='*80}\n")
    
    # Get user's order history
    print("FETCHING ORDER HISTORY...")
    orders = get_user_orders(user_id)
    
    if not orders:
        print("No orders found for this user.")
        return
    
    print(f"Found {len(orders)} orders\n")
    
    # Extract products from orders
    ordered_product_ids = set()
    ordered_categories = {}
    
    print("ORDER DETAILS:")
    print("-" * 80)
    
    for idx, order in enumerate(orders, 1):
        print(f"\nOrder #{idx} (ID: {order.get('_id')}, Status: {order.get('status')})")
        items = order.get("items", [])
        
        for item in items:
            product_id = item.get("product_id")
            if product_id:
                ordered_product_ids.add(product_id)
                
                # Get product details
                product = get_product_details(product_id)
                if product:
                    name = product.get("name", "Unknown")
                    category = product.get("category", "Unknown")
                    price = item.get("price", 0)
                    quantity = item.get("quantity", 1)
                    
                    print(f"  - {name} (Category: {category}, Qty: {quantity}, Price: ${price})")
                    
                    # Track category preferences
                    ordered_categories[category] = ordered_categories.get(category, 0) + quantity
    
    print(f"\n{'='*80}")
    print(f"ORDER SUMMARY:")
    print(f"  Total unique products ordered: {len(ordered_product_ids)}")
    print(f"  Category preferences:")
    for category, count in sorted(ordered_categories.items(), key=lambda x: x[1], reverse=True):
        print(f"    - {category}: {count} items")
    
    # Get recommendations
    print(f"\n{'='*80}")
    print("FETCHING PERSONALIZED RECOMMENDATIONS...")
    recommendations = get_recommendations(user_id, limit=10)
    
    if not recommendations:
        print("No recommendations found.")
        return
    
    print(f"Found {len(recommendations)} recommendations\n")
    
    print("RECOMMENDATION DETAILS:")
    print("-" * 80)
    
    for idx, rec in enumerate(recommendations, 1):
        product_id = rec.get("product_id")
        score = rec.get("score", 0)
        rec_type = rec.get("type", "unknown")
        
        # Get product details
        product = get_product_details(product_id)
        
        if product:
            name = product.get("name", "Unknown")
            category = product.get("category", "Unknown")
            description = product.get("description", "")[:100]
            tags = product.get("tags", [])
            
            # Check if this product was already ordered
            already_ordered = "[ALREADY ORDERED]" if product_id in ordered_product_ids else "[NEW]"
            
            # Check if category matches user's preferences
            category_match = "[MATCH]" if category in ordered_categories else "[NEW CAT]"
            
            print(f"\n{idx}. {name} {already_ordered}")
            print(f"   Score: {score:.4f} | Type: {rec_type}")
            print(f"   Category: {category} {category_match}")
            print(f"   Tags: {', '.join(tags[:5])}")
    
    # Analysis
    print(f"\n{'='*80}")
    print("RECOMMENDATION ANALYSIS:")
    print("-" * 80)
    
    # Count recommendations by category
    rec_categories = {}
    new_recommendations = 0
    category_matches = 0
    
    for rec in recommendations:
        product_id = rec.get("product_id")
        product = get_product_details(product_id)
        
        if product:
            category = product.get("category", "Unknown")
            rec_categories[category] = rec_categories.get(category, 0) + 1
            
            if product_id not in ordered_product_ids:
                new_recommendations += 1
            
            if category in ordered_categories:
                category_matches += 1
    
    print(f"New products (not previously ordered): {new_recommendations}/{len(recommendations)}")
    print(f"Category matches with order history: {category_matches}/{len(recommendations)}")
    print(f"\nRecommended categories:")
    for category, count in sorted(rec_categories.items(), key=lambda x: x[1], reverse=True):
        match = "[MATCHES ORDER HISTORY]" if category in ordered_categories else "[New category]"
        print(f"  - {category}: {count} recommendations {match}")
    
    # Check if recommendations align with order history
    if len(recommendations) > 0:
        alignment_percentage = (category_matches / len(recommendations)) * 100
        print(f"\nCategory alignment: {alignment_percentage:.1f}% of recommendations match order history categories")
    
    print(f"\n{'='*80}\n")

def main():
    """Main function."""
    print("\nUSER RECOMMENDATION VERIFICATION TOOL")
    print("=" * 80)
    
    test_user_id = "690a0e2c72a78ccd22c60e28"  # From the logs
    
    print(f"\nTesting with user ID: {test_user_id}")
    analyze_user_recommendations(test_user_id)
    
    print("\nVerification complete!")

if __name__ == "__main__":
    main()
