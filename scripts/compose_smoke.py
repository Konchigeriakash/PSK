"""Exercise the disposable Compose stack through its published loopback URL."""
import http.cookiejar
import json
import os
from urllib.request import build_opener, HTTPCookieProcessor, Request
from uuid import uuid4

BASE = "http://127.0.0.1:" + os.getenv("PSK_WEB_PORT", "5173")


def request(browser, method, path, body=None, token=None, extra_headers=None):
    headers = {"Accept": "application/json", "Origin": BASE}
    if token:
        headers["Authorization"] = "Bearer " + token
    if body is not None:
        headers["Content-Type"] = "application/json"
    headers.update(extra_headers or {})
    data = json.dumps(body).encode() if body is not None else None
    with browser.open(Request(BASE + path, data=data, headers=headers, method=method), timeout=30) as response:
        raw = response.read()
        if "application/json" in response.headers.get("Content-Type", ""):
            return json.loads(raw)
        return raw.decode()


def login(browser, email, password):
    return request(browser, "POST", "/api/auth/login", {"email": email, "password": password})


def main():
    customer = build_opener(HTTPCookieProcessor(http.cookiejar.CookieJar()))
    admin = build_opener(HTTPCookieProcessor(http.cookiejar.CookieJar()))

    assert "<html" in request(customer, "GET", "/").lower()
    assert "<html" in request(customer, "GET", "/checkout").lower()
    catalog = request(customer, "GET", "/api/products?page=0&size=20")
    product = next(item for item in catalog["content"] if item["stockQuantity"] > 0)
    product_id = product["id"]
    original_stock = product["stockQuantity"]

    auth = login(customer, "demo-customer@example.test",
                 os.getenv("PSK_DEMO_CUSTOMER_PASSWORD", "psk-demo-customer-2026"))
    assert auth["role"] == "CUSTOMER"
    renewed = request(customer, "POST", "/api/auth/refresh", {},
                      extra_headers={"X-PSK-CSRF": "1"})
    token = renewed["token"]
    request(customer, "DELETE", "/api/cart", token=token)
    request(customer, "POST", "/api/cart", {"productId": product_id, "quantity": 1}, token)
    details = {"deliveryAddress": "Compose smoke fixture", "phone": "919000000000", "paymentMode": "COD"}
    key = {"Idempotency-Key": str(uuid4())}
    order = request(customer, "POST", "/api/orders", details, token, key)
    replay = request(customer, "POST", "/api/orders", details, token, key)
    assert order["id"] == replay["id"]
    assert request(customer, "GET", f"/api/products/{product_id}")["stockQuantity"] == original_stock - 1

    admin_auth = login(admin, "demo-admin@example.test",
                       os.getenv("PSK_DEMO_ADMIN_PASSWORD", "psk-demo-admin-2026"))
    assert admin_auth["role"] == "ADMIN"
    admin_token = admin_auth["token"]
    order_id = order["id"]
    cancelled = request(admin, "PATCH", f"/api/admin/orders/{order_id}/status",
                        {"status": "CANCELLED"}, admin_token)
    assert cancelled["status"] == "CANCELLED"
    assert request(customer, "GET", f"/api/products/{product_id}")["stockQuantity"] == original_stock
    history = request(admin, "GET", f"/api/admin/products/{product_id}/inventory", token=admin_token)
    assert history["content"][0]["reason"] == "CANCELLATION"
    assert history["content"][0]["orderId"] == order_id
    print("Compose smoke passed: SPA routes, login, refresh, checkout replay, cancellation and inventory history.")


if __name__ == "__main__":
    main()
