#!/usr/bin/env python3
"""
Comprehensive Test Script for Recommendation System Endpoints

This script tests all recommendation endpoints with multiple scenarios:
- Track interactions (view, click, add_to_cart, purchase)
- Get personalized recommendations
- Get popular recommendations
- Multiple users, products, and event types
- Validates actual output against expected results

Usage:
    python test_recommendation_endpoints.py
"""

import requests
import json
import time
import sys
from typing import Dict, List, Any, Optional, Tuple

try:
    import requests
except Exception:
    print("This test requires the 'requests' package. Install it with: pip install requests")
    sys.exit(1)

# Configuration
API_BASE = "http://localhost:5000"
RECOMMEND_BASE = f"{API_BASE}/api/user/recommend"

# Test data
TEST_USERS = [
    {"user_id": "user_001", "name": "Alice"},
    {"user_id": "user_002", "name": "Bob"},
    {"user_id": "user_003", "name": "Charlie"},
    {"user_id": "user_004", "name": "Diana"},
]

TEST_PRODUCTS = [
    {
        "_id": "prod_001",
        "name": "Chocolate Cake",
        "description": "Rich and creamy chocolate cake with chocolate frosting",
        "tags": ["chocolate", "cake", "dessert", "sweet"],
        "category": "Cakes",
        "price": 25.99,
    },
    {
        "_id": "prod_002",
        "name": "Vanilla Cake",
        "description": "Classic vanilla cake with vanilla buttercream",
        "tags": ["vanilla", "cake", "dessert", "classic"],
        "category": "Cakes",
        "price": 22.99,
    },
    {
        "_id": "prod_003",
        "name": "Red Velvet Cake",
        "description": "Traditional red velvet cake with cream cheese frosting",
        "tags": ["red velvet", "cake", "dessert", "cream cheese"],
        "category": "Cakes",
        "price": 28.99,
    },
    {
        "_id": "prod_004",
        "name": "Chocolate Chip Cookies",
        "description": "Homemade chocolate chip cookies, fresh and crispy",
        "tags": ["cookies", "chocolate chip", "dessert", "snacks"],
        "category": "Cookies",
        "price": 12.99,
    },
    {
        "_id": "prod_005",
        "name": "Cheesecake",
        "description": "New York style cheesecake with strawberry topping",
        "tags": ["cheesecake", "dessert", "cream cheese", "strawberry"],
        "category": "Cakes",
        "price": 32.99,
    },
    {
        "_id": "prod_006",
        "name": "Chocolate Truffle Cake",
        "description": "Decadent chocolate truffle cake with ganache",
        "tags": ["chocolate", "truffle", "cake", "dessert", "ganache"],
        "category": "Cakes",
        "price": 35.99,
    },
    {
        "_id": "prod_007",
        "name": "Vanilla Cupcakes",
        "description": "Delicious vanilla cupcakes with buttercream frosting",
        "tags": ["vanilla", "cupcakes", "dessert", "buttercream"],
        "category": "Cupcakes",
        "price": 15.99,
    },
    {
        "_id": "prod_008",
        "name": "Coffee Cake",
        "description": "Cinnamon coffee cake perfect for breakfast or dessert",
        "tags": ["coffee", "cake", "cinnamon", "breakfast"],
        "category": "Cakes",
        "price": 18.99,
    },
]

# Color codes for terminal output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    RESET = '\033[0m'
    BOLD = '\033[1m'


def print_header(text: str):
    """Print a formatted header."""
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.BLUE}{text}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}\n")


def print_success(text: str):
    """Print success message."""
    print(f"{Colors.GREEN}✓ {text}{Colors.RESET}")


def print_error(text: str):
    """Print error message."""
    print(f"{Colors.RED}✗ {text}{Colors.RESET}")


def print_info(text: str):
    """Print info message."""
    print(f"{Colors.YELLOW}ℹ {text}{Colors.RESET}")


def http(method: str, path: str, *, json_body: Optional[Dict[str, Any]] = None,
         params: Optional[Dict[str, Any]] = None,
         expected_status: Optional[int] = None) -> Tuple[int, Dict[str, Any]]:
    """
    Make HTTP request and validate response.
    
    Args:
        method: HTTP method ('GET', 'POST', etc.)
        path: Endpoint path (relative to API_BASE)
        json_body: Request body data (for POST)
        params: Query parameters (for GET)
        expected_status: Expected HTTP status code (raises AssertionError if mismatch)
    
    Returns:
        Tuple of (status_code, response_dict)
    
    Raises:
        AssertionError: If expected_status is provided and doesn't match actual status
    """
    if not path.startswith('/'):
        path = '/' + path
    url = API_BASE + path
    
    try:
        if method.upper() == 'POST':
            resp = requests.post(url, json=json_body, params=params, timeout=30)
        elif method.upper() == 'GET':
            resp = requests.get(url, params=params, timeout=30)
        else:
            raise ValueError(f"Unsupported method: {method}")
    except Exception as e:
        print(f"[ERROR] HTTP {method} {path} failed: {e}")
        raise

    status = resp.status_code
    try:
        data = resp.json() if resp.content else {}
    except Exception:
        data = {"_raw": resp.text}

    if expected_status is not None and status != expected_status:
        print(f"[!] Expected {expected_status} but got {status} for {method} {path}")
        print(f"Response: {json.dumps(data, indent=2, default=str)}")
        raise AssertionError(f"Unexpected status {status} for {method} {path}")

    print(f"[{status}] {method} {path}")
    if params:
        print(f"  Query params: {params}")
    if json_body:
        print(f"  Body: {json.dumps(json_body, indent=2)}")
    
    return status, data


def ensure_test_products() -> Dict[str, str]:
    """
    Ensure test products exist in the database.
    
    Returns:
        Dictionary mapping product names to their IDs
    """
    print_info("Ensuring test products exist...")
    product_ids = {}
    
    for product in TEST_PRODUCTS:
        payload = {
            "name": product["name"],
            "description": product["description"],
            "tags": product["tags"],
            "category": product["category"],
            "price": product["price"],
            "status": "active",
            "stock_qty": 100,
        }
        
        try:
            status, response = http('POST', '/api/admin/products/', 
                                  json_body=payload, expected_status=201)
            product_id = response.get('_id')
            if product_id:
                product_ids[product["_id"]] = product_id
                print_success(f"Created product: {product['name']} (ID: {product_id})")
        except AssertionError:
            # Product might already exist, try to get it
            print_info(f"Product may already exist: {product['name']}, skipping...")
            product_ids[product["_id"]] = product["_id"]  # Use original ID
    
    return product_ids


def test_track_interaction(user_id: str, product_id: str, event: str, 
                          expected_status: int = 201) -> Dict[str, Any]:
    """
    Test tracking an interaction.
    
    Args:
        user_id: User ID
        product_id: Product ID
        event: Event type
        expected_status: Expected HTTP status code
    
    Returns:
        Response dictionary
    
    Raises:
        AssertionError: If response doesn't match expected format
    """
    payload = {
        "user_id": user_id or "",
        "product_id": product_id or "",
        "event": event or "click",
    }
    
    status, response = http('POST', '/api/user/recommend/track', 
                          json_body=payload, expected_status=expected_status)
    
    # Validate response structure
    if expected_status == 201:
        assert "tracked" in response, f"Response missing 'tracked' field: {response}"
        assert response.get("tracked") == True, f"Expected tracked=True, got {response.get('tracked')}"
        print_success(f"  ✓ Tracked: User={user_id or '(anonymous)'}, Product={product_id or '(none)'}, Event={event or 'click'}")
    
    return response


def test_get_recommendations(user_id: Optional[str] = None, limit: int = 10, 
                            rec_type: str = "personalized",
                            expected_status: int = 200) -> Dict[str, Any]:
    """
    Test getting recommendations.
    
    Args:
        user_id: User ID (optional)
        limit: Number of recommendations
        rec_type: "personalized" or "popular"
        expected_status: Expected HTTP status code
    
    Returns:
        Response dictionary
    
    Raises:
        AssertionError: If response doesn't match expected format
    """
    params = {
        "limit": limit,
        "type": rec_type,
    }
    
    if user_id:
        params["user_id"] = user_id
    
    status, response = http('GET', '/api/user/recommend/suggest', 
                          params=params, expected_status=expected_status)
    
    # Validate response structure
    assert "recommendations" in response, f"Response missing 'recommendations' field: {response}"
    assert "count" in response, f"Response missing 'count' field: {response}"
    assert "type" in response, f"Response missing 'type' field: {response}"
    assert isinstance(response["recommendations"], list), "recommendations must be a list"
    assert isinstance(response["count"], int), "count must be an integer"
    assert response["count"] == len(response["recommendations"]), "count doesn't match recommendations length"
    
    # Validate recommendation objects
    for rec in response["recommendations"]:
        assert "product_id" in rec, f"Recommendation missing 'product_id': {rec}"
        assert "score" in rec, f"Recommendation missing 'score': {rec}"
        assert "type" in rec, f"Recommendation missing 'type': {rec}"
        assert isinstance(rec["score"], (int, float)), f"Score must be numeric: {rec['score']}"
    
    recommendations = response.get("recommendations", [])
    count = response.get("count", 0)
    rec_type_returned = response.get("type", "unknown")
    
    print_success(f"  ✓ Got {count} {rec_type_returned} recommendations")
    if recommendations:
        top_rec = recommendations[0]
        print_info(f"    Top: Product {top_rec.get('product_id')} - Score: {top_rec.get('score')} ({top_rec.get('type')})")
    
    return response


def run_tracking_tests(product_ids: Dict[str, str]):
    """
    Run comprehensive tracking tests with validation.
    
    Args:
        product_ids: Dictionary mapping product test IDs to actual database IDs
    """
    print_header("TRACKING TESTS")
    
    # Test 1: Basic tracking scenarios
    print_info("Test 1.1: View Events")
    test_track_interaction("user_001", product_ids.get("prod_001", "prod_001"), "view")
    test_track_interaction("user_001", product_ids.get("prod_002", "prod_002"), "view")
    time.sleep(0.1)
    
    print_info("Test 1.2: Click Events")
    test_track_interaction("user_001", product_ids.get("prod_001", "prod_001"), "click")
    test_track_interaction("user_001", product_ids.get("prod_002", "prod_002"), "click")
    test_track_interaction("user_001", product_ids.get("prod_003", "prod_003"), "click")
    time.sleep(0.1)
    
    print_info("Test 1.3: Add to Cart Events")
    test_track_interaction("user_001", product_ids.get("prod_003", "prod_003"), "add_to_cart")
    test_track_interaction("user_002", product_ids.get("prod_001", "prod_001"), "add_to_cart")
    time.sleep(0.1)
    
    # Test 2: Purchase tracking (most important for recommendations)
    print_info("\nTest 2: Purchase Tracking (High Weight)")
    test_track_interaction("user_001", product_ids.get("prod_001", "prod_001"), "purchase")
    test_track_interaction("user_001", product_ids.get("prod_002", "prod_002"), "purchase")
    test_track_interaction("user_002", product_ids.get("prod_001", "prod_001"), "purchase")
    test_track_interaction("user_002", product_ids.get("prod_004", "prod_004"), "purchase")
    test_track_interaction("user_003", product_ids.get("prod_005", "prod_005"), "purchase")
    time.sleep(0.1)
    
    # Test 3: Multiple users, multiple products
    print_info("\nTest 3: Multiple Users & Products")
    for user in TEST_USERS[:3]:  # First 3 users
        for product in TEST_PRODUCTS[:4]:  # First 4 products
            product_id = product_ids.get(product["_id"], product["_id"])
            test_track_interaction(user["user_id"], product_id, "view")
            time.sleep(0.05)
    
    # Test 4: Anonymous tracking (no user_id)
    print_info("\nTest 4: Anonymous Tracking")
    test_track_interaction("", product_ids.get("prod_001", "prod_001"), "view")
    test_track_interaction("", product_ids.get("prod_002", "prod_002"), "click")
    time.sleep(0.1)
    
    # Test 5: Edge cases
    print_info("\nTest 5: Edge Cases")
    test_track_interaction("user_001", product_ids.get("prod_001", "prod_001"), "")  # Empty event
    test_track_interaction("user_001", "", "view")  # Empty product_id
    test_track_interaction("", "", "click")  # Both empty
    time.sleep(0.1)
    
    print_success(f"\n✓ All tracking tests completed")


def run_recommendation_tests(product_ids: Dict[str, str]):
    """
    Run comprehensive recommendation tests with validation.
    
    Args:
        product_ids: Dictionary mapping product test IDs to actual database IDs
    """
    print_header("RECOMMENDATION TESTS")
    
    # Wait a bit for tracking data to be processed
    print_info("Waiting 2 seconds for data to be processed...")
    time.sleep(2)
    
    # Test 1: Personalized recommendations for user_001
    print_info("Test 1: Personalized Recommendations (user_001)")
    result1 = test_get_recommendations(user_id="user_001", limit=10, rec_type="personalized")
    
    # Validate user_001 should see recommendations based on their interactions
    # They viewed/clicked/purchased prod_001, prod_002, prod_003
    assert result1.get("type") in ["personalized", "popular"], f"Unexpected type: {result1.get('type')}"
    assert result1.get("count") > 0, "Should have at least one recommendation"
    print_info(f"  Response type: {result1.get('type')}")
    print_info(f"  Total recommendations: {result1.get('count')}")
    
    if result1.get("recommendations"):
        print_info("  Top 5 recommendations:")
        for idx, rec in enumerate(result1["recommendations"][:5], 1):
            rec_type = rec.get('type', 'unknown')
            score = rec.get('score', 0)
            print_info(f"    {idx}. Product {rec.get('product_id')} - Score: {score:.4f} ({rec_type})")
    
    # Test 2: Popular recommendations (no user_id)
    print_info("\nTest 2: Popular Recommendations (No User)")
    result2 = test_get_recommendations(user_id=None, limit=5, rec_type="popular")
    assert result2.get("type") == "popular", f"Expected type='popular', got {result2.get('type')}"
    print_info(f"  Response type: {result2.get('type')}")
    print_info(f"  Total recommendations: {result2.get('count')}")
    
    # Test 3: Personalized recommendations for user_002
    print_info("\nTest 3: Personalized Recommendations (user_002)")
    result3 = test_get_recommendations(user_id="user_002", limit=8, rec_type="personalized")
    assert result3.get("count") >= 0, "Count should be non-negative"
    print_info(f"  Response type: {result3.get('type')}")
    print_info(f"  Total recommendations: {result3.get('count')}")
    
    # Test 4: Different limit values
    print_info("\nTest 4: Different Limit Values")
    for limit in [5, 10, 20]:
        result = test_get_recommendations(user_id="user_001", limit=limit, rec_type="personalized")
        actual_count = result.get("count", 0)
        assert actual_count <= limit, f"Got {actual_count} recommendations, expected max {limit}"
        print_info(f"  Limit {limit}: Got {actual_count} recommendations (max {limit})")
    
    # Test 5: Popular vs Personalized comparison
    print_info("\nTest 5: Popular vs Personalized Comparison")
    popular_result = test_get_recommendations(user_id="user_001", limit=10, rec_type="popular")
    personalized_result = test_get_recommendations(user_id="user_001", limit=10, rec_type="personalized")
    
    assert popular_result.get("type") == "popular", "Popular type mismatch"
    assert personalized_result.get("type") in ["personalized", "popular"], "Personalized type mismatch"
    
    print_info("  Popular recommendations (first 3):")
    if popular_result.get("recommendations"):
        for rec in popular_result["recommendations"][:3]:
            print_info(f"    Product {rec.get('product_id')} - Score: {rec.get('score')}")
    
    print_info("  Personalized recommendations (first 3):")
    if personalized_result.get("recommendations"):
        for rec in personalized_result["recommendations"][:3]:
            print_info(f"    Product {rec.get('product_id')} - Score: {rec.get('score')}")
    
    # Test 6: Multiple users
    print_info("\nTest 6: Recommendations for Multiple Users")
    for user in TEST_USERS[:3]:
        result = test_get_recommendations(user_id=user["user_id"], limit=5, rec_type="personalized")
        count = result.get("count", 0)
        print_info(f"  {user['name']} ({user['user_id']}): {count} recommendations")
        assert count >= 0, "Count should be non-negative"
    
    print_success("\n✓ All recommendation tests completed with validation")


def run_integration_test(product_ids: Dict[str, str]):
    """
    Run end-to-end integration test with full validation.
    
    Args:
        product_ids: Dictionary mapping product test IDs to actual database IDs
    """
    print_header("INTEGRATION TEST: Complete User Journey")
    
    test_user = "test_integration_user"
    test_product_ids = [
        product_ids.get("prod_001", "prod_001"),
        product_ids.get("prod_002", "prod_002"),
        product_ids.get("prod_003", "prod_003"),
        product_ids.get("prod_006", "prod_006"),
    ]
    
    print_info(f"Step 1: User {test_user} views products")
    for product_id in test_product_ids:
        test_track_interaction(test_user, product_id, "view")
        time.sleep(0.1)
    
    print_info(f"Step 2: User {test_user} clicks on some products")
    for product_id in test_product_ids[:3]:
        test_track_interaction(test_user, product_id, "click")
        time.sleep(0.1)
    
    print_info(f"Step 3: User {test_user} adds to cart")
    test_track_interaction(test_user, test_product_ids[0], "add_to_cart")
    test_track_interaction(test_user, test_product_ids[1], "add_to_cart")
    time.sleep(0.1)
    
    print_info(f"Step 4: User {test_user} purchases products")
    test_track_interaction(test_user, test_product_ids[0], "purchase")
    test_track_interaction(test_user, test_product_ids[1], "purchase")
    time.sleep(0.1)
    
    print_info("Step 5: Wait for data processing...")
    time.sleep(2)
    
    print_info(f"Step 6: Get personalized recommendations for {test_user}")
    result = test_get_recommendations(user_id=test_user, limit=10, rec_type="personalized")
    
    # Validate integration test results
    assert result.get("recommendations") is not None, "Should have recommendations list"
    assert result.get("count") >= 0, "Count should be non-negative"
    
    count = result.get("count", 0)
    print_success(f"✓ Integration test successful!")
    print_info(f"  Received {count} recommendations")
    print_info(f"  Recommendation type: {result.get('type')}")
    
    if result.get("recommendations"):
        print_info("  Top 5 recommendations (should be similar to Chocolate/Vanilla cakes):")
        for idx, rec in enumerate(result["recommendations"][:5], 1):
            product_id = rec.get("product_id")
            score = rec.get("score")
            rec_type = rec.get("type", "unknown")
            product = next((p for p in TEST_PRODUCTS if p["_id"] == product_id or 
                          product_ids.get(p["_id"]) == product_id), None)
            product_name = product["name"] if product else product_id
            print_info(f"    {idx}. {product_name} (ID: {product_id}, Score: {score:.4f}, Type: {rec_type})")
        
        # Validate that scores are in expected range
        for rec in result["recommendations"]:
            score = rec.get("score", 0)
            assert isinstance(score, (int, float)), f"Score must be numeric: {score}"
            if result.get("type") == "personalized":
                assert 0 <= score <= 10, f"Personalized score should be between 0-10, got {score}"


def validate_responses(product_ids: Dict[str, str]):
    """
    Validate that responses match expected format with assertions.
    
    Args:
        product_ids: Dictionary mapping product test IDs to actual database IDs
    """
    print_header("RESPONSE VALIDATION")
    
    # Validate track response
    print_info("Validating track endpoint response format...")
    status, response = http('POST', '/api/user/recommend/track', json_body={
        "user_id": "validation_user",
        "product_id": product_ids.get("prod_001", "prod_001"),
        "event": "click"
    }, expected_status=201)
    
    assert "tracked" in response, f"Response missing 'tracked' field: {response}"
    assert response.get("tracked") == True, f"Expected tracked=True, got {response.get('tracked')}"
    print_success("  ✓ Track endpoint response format is correct")
    
    # Validate suggest response
    print_info("Validating suggest endpoint response format...")
    status, response = http('GET', '/api/user/recommend/suggest', params={
        "user_id": "user_001",
        "limit": 5,
        "type": "personalized"
    }, expected_status=200)
    
    required_fields = ["recommendations", "count", "type"]
    missing_fields = [field for field in required_fields if field not in response]
    assert not missing_fields, f"Missing fields in response: {missing_fields}"
    print_success("  ✓ Suggest endpoint response format is correct")
    
    # Validate recommendation structure
    if response["recommendations"]:
        rec = response["recommendations"][0]
        rec_fields = ["product_id", "score", "type"]
        missing_rec_fields = [field for field in rec_fields if field not in rec]
        assert not missing_rec_fields, f"Missing fields in recommendation: {missing_rec_fields}"
        print_success("  ✓ Recommendation object structure is correct")
    
    # Validate response data types
    assert isinstance(response["recommendations"], list), "recommendations must be a list"
    assert isinstance(response["count"], int), "count must be an integer"
    assert isinstance(response["type"], str), "type must be a string"
    assert response["count"] == len(response["recommendations"]), "count must match recommendations length"
    print_success("  ✓ Response data types are correct")
    
    print_success("\n✓ All response validations passed")


def wait_for_health(max_wait_seconds: int = 15) -> None:
    """Wait for API to be healthy."""
    deadline = time.time() + max_wait_seconds
    last_err: Optional[Exception] = None
    while time.time() < deadline:
        try:
            status, data = http('GET', '/health')
            if status == 200 and isinstance(data, dict) and data.get('status') == 'ok':
                print_success("API is healthy")
                return
        except Exception as e:
            last_err = e
        time.sleep(0.5)
    raise RuntimeError(f"Server not healthy at {API_BASE}/health: {last_err}")


def main():
    """Main test execution."""
    print(f"\n{Colors.BOLD}{Colors.BLUE}")
    print("╔" + "="*58 + "╗")
    print("║" + " "*15 + "RECOMMENDATION SYSTEM TEST" + " "*18 + "║")
    print("╚" + "="*58 + "╝")
    print(f"{Colors.RESET}\n")
    
    # Check API availability
    print_info("Checking API availability...")
    try:
        wait_for_health()
    except Exception as e:
        print_error(f"Failed to connect to API: {e}")
        print_error(f"Make sure the backend is running on {API_BASE}")
        sys.exit(1)
    
    # Ensure test products exist
    print_header("SETUP: Creating Test Products")
    product_ids = ensure_test_products()
    time.sleep(1)
    
    # Run tests with validation
    try:
        run_tracking_tests(product_ids)
        time.sleep(2)  # Wait for tracking data to be processed
        
        run_recommendation_tests(product_ids)
        run_integration_test(product_ids)
        validate_responses(product_ids)
        
        # Final summary
        print_header("TEST SUMMARY")
        print_success("✓ All tests completed successfully!")
        print_info("\nTest Coverage:")
        print_info("  ✓ Tracking endpoint (view, click, add_to_cart, purchase)")
        print_info("  ✓ Personalized recommendations")
        print_info("  ✓ Popular recommendations")
        print_info("  ✓ Response format validation")
        print_info("  ✓ Integration test (complete user journey)")
        print_info("\nValidation Checks:")
        print_info("  ✓ Response status codes")
        print_info("  ✓ Response structure and fields")
        print_info("  ✓ Data types and value ranges")
        print_info("  ✓ Recommendation count limits")
        print(f"\n{Colors.BOLD}{Colors.GREEN}All tests passed! ✓{Colors.RESET}\n")
        
    except AssertionError as e:
        print_error(f"\n✗ Test assertion failed: {e}")
        sys.exit(1)
    except Exception as e:
        print_error(f"\n✗ Test execution failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    main()

