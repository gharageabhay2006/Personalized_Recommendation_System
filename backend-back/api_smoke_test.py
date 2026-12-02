import json
import os
import sys
import time
import uuid
from typing import Any, Dict, Optional, Tuple


try:
    import requests  # type: ignore
except Exception:
    print("This test requires the 'requests' package. Install it with: pip install requests")
    sys.exit(1)


BASE_URL = os.getenv('BASE_URL', 'http://localhost:5000').rstrip('/')


def _url(path: str) -> str:
    if not path.startswith('/'):
        path = '/' + path
    return BASE_URL + path


def http(method: str, path: str, *, json_body: Optional[Dict[str, Any]] = None,
         expected_status: Optional[int] = None) -> Tuple[int, Dict[str, Any]]:
    url = _url(path)
    try:
        resp = requests.request(method=method.upper(), url=url, json=json_body, timeout=30)
    except Exception as e:
        print(f"HTTP {method} {url} failed: {e}")
        raise

    status = resp.status_code
    try:
        data = resp.json() if resp.content else {}
    except Exception:
        data = {"_raw": resp.text}

    if expected_status is not None and status != expected_status:
        print(f"[!] Expected {expected_status} but got {status} for {method} {path}\nResponse: {json.dumps(data, indent=2, default=str)}")
        raise AssertionError(f"Unexpected status {status} for {method} {path}")

    print(f"[{status}] {method} {path}")
    return status, data


def wait_for_health(max_wait_seconds: int = 15) -> None:
    deadline = time.time() + max_wait_seconds
    last_err: Optional[Exception] = None
    while time.time() < deadline:
        try:
            status, data = http('GET', '/health')
            if status == 200 and isinstance(data, dict) and data.get('status') == 'ok':
                return
        except Exception as e:
            last_err = e
        time.sleep(0.5)
    raise RuntimeError(f"Server not healthy at {_url('/health')}: {last_err}")


def main() -> None:
    print(f"Base URL: {BASE_URL}")
    wait_for_health()
    http('GET', '/test-auth', expected_status=200)

    unique = uuid.uuid4().hex[:8]

    # --- Admin Auth ---
    admin_username = f"admin_{unique}"
    admin_password = "Adm1n!pass"
    http('POST', '/api/admin/auth/signup', json_body={
        'username': admin_username,
        'password': admin_password,
    }, expected_status=201)

    http('POST', '/api/admin/auth/login', json_body={
        'username': admin_username,
        'password': admin_password,
    }, expected_status=200)

    http('POST', '/api/admin/auth/logout', expected_status=200)

    # --- Admin: Create Product ---
    product_name = f"Choco Truffle {unique}"
    _, prod_created = http('POST', '/api/admin/products/', json_body={
        'name': product_name,
        'description': 'Rich cake',
        'category': 'cakes',
        'price': 10.99,
        'stock_qty': 50,
        'status': 'active',
        'images': [{'url': 'https://example.com/img.jpg', 'alt': 'img', 'is_primary': True}],
        'tags': ['chocolate', 'truffle'],
    }, expected_status=201)
    product_id = prod_created.get('_id')
    assert product_id, 'product _id missing'

    http('GET', '/api/admin/products/', expected_status=200)
    http('GET', f'/api/admin/products/{product_id}', expected_status=200)
    http('PUT', f'/api/admin/products/{product_id}', json_body={
        'stock_qty': 42
    }, expected_status=200)

    # --- User Register/Login ---
    user_email = f"user_{unique}@example.com"
    _, user_created = http('POST', '/api/user/auth/register', json_body={
        'name': f'User {unique}',
        'email': user_email,
        'pass': 'UserPass#123',
        'address': '123 Main St',
        'mob': '9999999999',
        'gender': 'female',
    }, expected_status=201)
    user_id = user_created.get('_id')
    assert user_id, 'user _id missing'

    http('POST', '/api/user/auth/login', json_body={
        'email': user_email,
        'pass': 'UserPass#123',
    }, expected_status=200)

    # --- User Products ---
    http('GET', '/api/user/products/?status=active&limit=10&skip=0', expected_status=200)
    http('GET', f'/api/user/products/{product_id}', expected_status=200)

    # --- Cart flow ---
    http('GET', f'/api/user/cart/view?user_id={user_id}', expected_status=200)
    _, cart_after_add = http('POST', '/api/user/cart/add', json_body={
        'user_id': user_id,
        'product_id': product_id,
        'qty': 2,
    }, expected_status=200)
    assert cart_after_add.get('items'), 'cart items missing after add'

    http('PUT', '/api/user/cart/update', json_body={
        'user_id': user_id,
        'product_id': product_id,
        'qty': 3,
    }, expected_status=200)

    http('DELETE', '/api/user/cart/remove', json_body={
        'user_id': user_id,
        'product_id': product_id,
    }, expected_status=200)

    # Add again to prepare order
    http('POST', '/api/user/cart/add', json_body={
        'user_id': user_id,
        'product_id': product_id,
        'qty': 1,
    }, expected_status=200)

    # --- Order create ---
    _, order_created = http('POST', '/api/user/order/create', json_body={
        'user_id': user_id,
        'payment_type': 'COD',
    }, expected_status=201)
    order_id = order_created.get('_id')
    assert order_id, 'order _id missing'

    http('GET', f'/api/user/order/status/{order_id}', expected_status=200)
    http('GET', f'/api/user/order/detail/{order_id}', expected_status=200)
    http('GET', f'/api/user/order/history?user_id={user_id}&limit=10&skip=0', expected_status=200)

    # --- Payments: offline then online ---
    http('POST', '/api/user/payment/initiate', json_body={
        'user_id': user_id,
        'order_id': order_id,
        'method': 'offline',
    }, expected_status=201)

    http('GET', f'/api/user/payment/status/{order_id}', expected_status=200)

    # Initiate online payment (creates separate payment record) and confirm success
    _, pay_online = http('POST', '/api/user/payment/initiate', json_body={
        'user_id': user_id,
        'order_id': order_id,
        'method': 'online',
    }, expected_status=201)
    pi_id = pay_online.get('provider_payment_intent_id')

    http('POST', '/api/user/payment/confirm', json_body={
        'order_id': order_id,
        'outcome': 'succeeded',
        'provider_payment_intent_id': pi_id,
    }, expected_status=200)

    http('GET', f'/api/user/payment/status/{order_id}', expected_status=200)

    # --- Recommendations ---
    http('POST', '/api/user/recommend/track', json_body={
        'user_id': user_id,
        'product_id': product_id,
        'event': 'click',
    }, expected_status=201)
    http('GET', '/api/user/recommend/suggest', expected_status=200)

    # --- Admin views ---
    http('GET', '/api/admin/orders/?limit=10&skip=0', expected_status=200)
    http('GET', f'/api/admin/orders/{order_id}', expected_status=200)
    http('PUT', f'/api/admin/orders/{order_id}/status', json_body={'status': 'Accepted'}, expected_status=200)
    http('GET', '/api/admin/payments/', expected_status=200)
    http('GET', '/api/admin/messages/', expected_status=200)
    http('GET', '/api/admin/users/?limit=10&skip=0', expected_status=200)
    http('GET', f'/api/admin/users/{user_id}', expected_status=200)

    # Cleanup: delete order (also deletes related payments)
    http('DELETE', f'/api/admin/orders/{order_id}', expected_status=200)

    # Delete user
    http('DELETE', f'/api/admin/users/{user_id}', expected_status=200)

    # Optional: delete product
    http('DELETE', f'/api/admin/products/{product_id}', expected_status=200)

    print('\nAll endpoint checks completed successfully.')


if __name__ == '__main__':
    try:
        main()
    except AssertionError:
        raise
    except Exception as e:
        print(f"Test run failed: {e}")
        sys.exit(2)


