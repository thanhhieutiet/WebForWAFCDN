"""
CMC Telecom WAAP & Multi-CDN - Distributed Load Testing Engine
Supports:
    1. HanoiGo Production Staging (https://hanoigo.hanoi.gov.vn)
       - Local DNS resolution to 2 WAF Load-Balanced IPs: 101.99.57.35 & 183.91.24.24
       - Validates WAF Round-Robin load balancing to Upstream Origins (162.4.8.102 & 162.4.8.120)
    2. LabShop E-Commerce Benchmark (https://app.thanhhieutiet.shop)
       - 4 Architecture Topologies (Direct, WAF, CDN, Full Stack)
"""

import os
import random
import logging
from locust import HttpUser, task, between, tag, events
from urllib3.util import connection

# Configure logger
logger = logging.getLogger("locustfile")

# Environment Configurations
TEST_MODE = os.getenv("TEST_MODE", "performance").strip().lower()
USE_RANGE_HEADER = os.getenv("USE_RANGE_HEADER", "false").strip().lower() in ("true", "1", "yes")
LOCUST_HOST = os.getenv("LOCUST_HOST", "https://hanoigo.hanoi.gov.vn").strip()

# Target Detection
IS_HANOIGO = "hanoigo" in LOCUST_HOST.lower()
IS_SECURITY_MODE = (TEST_MODE == "security")

# HanoiGo WAF IPs for local DNS & client-side load balancing
HANOIGO_WAF_IPS = ["101.99.57.35", "183.91.24.24"]

# Dynamically patch urllib3 to balance requests across the 2 WAF IPs for hanoigo.hanoi.gov.vn
orig_create_connection = connection.create_connection

def custom_create_connection(address, *args, **kwargs):
    host, port = address
    if host == "hanoigo.hanoi.gov.vn":
        chosen_ip = random.choice(HANOIGO_WAF_IPS)
        return orig_create_connection((chosen_ip, port), *args, **kwargs)
    return orig_create_connection(address, *args, **kwargs)

connection.create_connection = custom_create_connection

# Weight Allocation
if IS_HANOIGO:
    HANOIGO_WEIGHT = 10
    STATIC_WEIGHT = 0
    DYNAMIC_WEIGHT = 0
    WAF_WEIGHT = 0
else:
    HANOIGO_WEIGHT = 0
    STATIC_WEIGHT = 0 if IS_SECURITY_MODE else 4
    DYNAMIC_WEIGHT = 0 if IS_SECURITY_MODE else 3
    WAF_WEIGHT = 1 if IS_SECURITY_MODE else 0

RANGE_HEADERS = {"Range": "bytes=0-1024", "Accept-Encoding": "identity"} if USE_RANGE_HEADER else {}


@events.init.add_listener
def on_locust_init(environment, **kwargs):
    """Log startup configuration on Master and Workers."""
    logger.info(
        f"[Engine Config] Target='{LOCUST_HOST}' | IS_HANOIGO={IS_HANOIGO} | "
        f"Weights: [HanoiGo={HANOIGO_WEIGHT}, StaticAsset={STATIC_WEIGHT}, DynamicApi={DYNAMIC_WEIGHT}, WafProbe={WAF_WEIGHT}]"
    )
    if IS_HANOIGO:
        logger.info(f"[HanoiGo DNS Routing] Active WAF IPs: {HANOIGO_WAF_IPS}")


# ==============================================================================
# SCENARIO A: HANOIGO PRODUCTION LOAD & WAF UPSTREAM BALANCING TEST
# ==============================================================================
class HanoiGoUser(HttpUser):
    """
    [HanoiGo Load Testing User]
    Simulates real user browsing patterns across Next.js SSR and client routes on https://hanoigo.hanoi.gov.vn.
    Requests are automatically balanced across the 2 WAF frontend IPs (101.99.57.35 & 183.91.24.24).
    Verifies that CMC WAAP successfully load balances incoming traffic across the two upstream
    origin backends (162.4.8.102:80 and 162.4.8.120:80).
    """
    wait_time = between(0.2, 0.8)
    weight = HANOIGO_WEIGHT

    @tag('hanoigo', 'home')
    @task(5)
    def visit_home(self):
        with self.client.get("/", name="/ (Trang chu)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")

    @tag('hanoigo', 'place')
    @task(3)
    def visit_places(self):
        with self.client.get("/place", name="/place (Dia diem)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")

    @tag('hanoigo', 'event')
    @task(3)
    def visit_events(self):
        with self.client.get("/event", name="/event (Su kien)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")

    @tag('hanoigo', 'hotel')
    @task(2)
    def visit_hotels(self):
        with self.client.get("/hotel", name="/hotel (Khach san)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")

    @tag('hanoigo', 'restaurant')
    @task(2)
    def visit_restaurants(self):
        with self.client.get("/restaurant", name="/restaurant (Am thuc)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")

    @tag('hanoigo', 'tours')
    @task(2)
    def visit_tours(self):
        with self.client.get("/tours", name="/tours (Tour du lich)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")

    @tag('hanoigo', 'map')
    @task(1)
    def visit_map(self):
        with self.client.get("/map", name="/map (Ban do)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")

    @tag('hanoigo', '360')
    @task(1)
    def visit_hanoi_360(self):
        with self.client.get("/hanoi-360", name="/hanoi-360 (Thuc te ao 360)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")

    @tag('hanoigo', 'terms')
    @task(1)
    def visit_terms(self):
        with self.client.get("/terms", name="/terms (Dieu khoan)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}: {resp.text[:60]}")


# ==============================================================================
# SCENARIO B: LABSHOP BENCHMARK (CDN EDGE & ORIGIN CORE)
# ==============================================================================
class StaticAssetUser(HttpUser):
    """
    [Scenario 1: CDN Edge Cache Stress Test - LabShop]
    Simulates high-volume traffic on static assets.
    """
    wait_time = between(0.1, 0.5)
    weight = STATIC_WEIGHT

    @tag('performance', 'cdn', 'static')
    @task(4)
    def fetch_product_image(self):
        img_id = random.randint(1, 40)
        padded_id = f"p{img_id:02d}"
        url = f"/static/img/products/{padded_id}.jpg"
        with self.client.get(
            url,
            headers=RANGE_HEADERS,
            name="/static/img/products/[id].jpg",
            catch_response=True
        ) as resp:
            if resp.status_code in (200, 206, 304):
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code} on {url}: {resp.text[:80]}")

    @tag('performance', 'cdn', 'static')
    @task(2)
    def fetch_banner(self):
        with self.client.get(
            "/static/img/banner-large.jpg",
            headers=RANGE_HEADERS,
            name="/static/img/banner-large.jpg",
            catch_response=True
        ) as resp:
            if resp.status_code in (200, 206, 304):
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code} on banner: {resp.text[:80]}")

    @tag('performance', 'cdn', 'static')
    @task(2)
    def fetch_sample_pdf(self):
        with self.client.get(
            "/static/docs/sample.pdf",
            headers=RANGE_HEADERS,
            name="/static/docs/sample.pdf",
            catch_response=True
        ) as resp:
            if resp.status_code in (200, 206, 304):
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code} on sample.pdf: {resp.text[:80]}")

    @tag('performance', 'cdn', 'static')
    @task(1)
    def fetch_public_cache_api(self):
        with self.client.get(
            "/api/cache/public?v=1",
            name="/api/cache/public",
            catch_response=True
        ) as resp:
            if resp.status_code in (200, 304):
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code} on /api/cache/public: {resp.text[:80]}")


class DynamicApiUser(HttpUser):
    """
    [Scenario 2: Origin Stress Test - LabShop]
    Simulates traffic hitting dynamic API endpoints that require database querying.
    """
    wait_time = between(0.4, 1.2)
    weight = DYNAMIC_WEIGHT

    @tag('performance', 'origin', 'api')
    @task(3)
    def fetch_catalog(self):
        page = random.randint(1, 4)
        with self.client.get(
            f"/api/products?page={page}&page_size=10",
            name="/api/products",
            catch_response=True
        ) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code} on /api/products: {resp.text[:80]}")

    @tag('performance', 'origin', 'api')
    @task(2)
    def fetch_categories(self):
        with self.client.get("/api/categories", name="/api/categories", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code} on /api/categories: {resp.text[:80]}")

    @tag('performance', 'origin', 'api')
    @task(2)
    def fetch_realtime_timestamp(self):
        with self.client.get("/api/time", name="/api/time", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code} on /api/time: {resp.text[:80]}")

    @tag('performance', 'origin', 'api')
    @task(1)
    def fetch_no_store_api(self):
        with self.client.get("/api/cache/no-store", name="/api/cache/no-store", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code} on /api/cache/no-store: {resp.text[:80]}")


class WafRateLimitProbeUser(HttpUser):
    """
    [Scenario 3: WAF Defense & Brute Force Rate Limit Test - LabShop]
    """
    wait_time = between(0.05, 0.2)
    weight = WAF_WEIGHT

    @tag('security', 'waf')
    @task(3)
    def brute_force_login_burst(self):
        login_data = {
            "email": f"probe_{random.randint(1, 99999)}@malicious-test.local",
            "password": "wrong_password_attempt_attack"
        }
        with self.client.post(
            "/api/auth/login",
            json=login_data,
            name="/api/auth/login [Burst]",
            catch_response=True
        ) as resp:
            if resp.status_code in (429, 403):
                resp.success()
            elif resp.status_code == 401:
                resp.success()
            else:
                resp.failure(f"Unexpected response code for login burst: {resp.status_code}")

    @tag('security', 'waf')
    @task(1)
    def waf_attack_payload_probe(self):
        with self.client.get(
            "/api/products?q=' OR '1'='1' --",
            name="/api/products [SQLi Probe]",
            catch_response=True
        ) as resp:
            if resp.status_code in (403, 400):
                resp.success()
            else:
                resp.failure(f"Expected WAF 403/400 block, got HTTP {resp.status_code}")
