#!/usr/bin/env python3
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
import datetime
import hashlib
import http.cookiejar
import json
import os
import re
import subprocess
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE = os.environ["PANEL_TEST_BASE"].rstrip("/")
ADMIN = os.environ["PANEL_TEST_ADMIN"]
CONFIG = Path(os.environ["PANEL_TEST_CONFIG"])
ROOT = Path(__file__).resolve().parents[3]
ANDROID_PROJECT = ROOT / "01-mobile-app/Android/Y-Dimensions"


def app_version():
    # رقم الإصدار مصدره الوحيد: build-config.json (ملف إعدادات البناء)
    config = ANDROID_PROJECT / "build-config.json"
    if config.exists():
        data = json.loads(config.read_text(encoding="utf-8"))
        version = data.get("versionName")
        assert version, "versionName not found in build-config.json"
        return version
    text = (ANDROID_PROJECT / "app/build.gradle.kts").read_text(encoding="utf-8")
    match = re.search(r'versionName\s*=\s*"([^"]+)"', text)
    assert match, "versionName not found in build-config.json or app/build.gradle.kts"
    return match.group(1)


def client():
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))


def request(opener, path, *, form=None, payload=None, token=None, admin_token=None):
    headers = {}
    data = None
    if form is not None:
        data = urllib.parse.urlencode(form).encode()
    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode()
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = "Bearer " + token
    if admin_token:
        headers["X-Admin-Token"] = admin_token
    req = urllib.request.Request(BASE + path, data=data, headers=headers)
    try:
        with opener.open(req, timeout=15) as response:
            return response.status, response.headers, response.read().decode("utf-8")
    except urllib.error.HTTPError as error:
        return error.code, error.headers, error.read().decode("utf-8")


def expect(status, wanted, body):
    assert status == wanted, f"expected {wanted}, got {status}: {body[:500]}"


def csrf(html):
    match = re.search(r'name="csrf" value="([0-9a-f]+)"', html)
    assert match, "missing CSRF token"
    return match.group(1)


def database(query):
    result = subprocess.check_output([
        "mysql", "--host=127.0.0.1", "--user=toolkit", "--database=toolkit_test",
        "--default-character-set=utf8mb4", "--batch", "--skip-column-names", "--execute", query,
    ], text=True)
    return result.strip()


def main():
    api = client()
    status, _, body = request(api, "/")
    expect(status, 200, body)
    assert json.loads(body)["version"] == app_version()

    status, _, body = request(api, "/api/auth.php?action=register", payload={
        "name": "<form><script>alert(1)</script></form>", "email": "integration@example.test", "password": "test-password-123"
    })
    expect(status, 201, body)
    registered = json.loads(body)
    token, user_id = registered["token"], registered["user"]["id"]
    old_token = token
    old_hash = hashlib.sha256(old_token.encode()).hexdigest()

    # The Flutter AuthSession rotates a real server token, not just local state.
    # The old session must stop working and the device catalogue must follow the new one.
    status, _, body = request(api, "/api/auth.php?action=refresh", payload={})
    expect(status, 401, body)
    status, _, body = request(api, "/api/auth.php?action=refresh", token=old_token, payload={})
    expect(status, 200, body)
    refreshed = json.loads(body)
    token = refreshed["token"]
    assert token and token != old_token and refreshed["user"]["id"] == user_id
    new_hash = hashlib.sha256(token.encode()).hexdigest()
    assert database(f"SELECT COUNT(*) FROM tokens WHERE token_hash='{old_hash}'") == "0"
    assert database(f"SELECT COUNT(*) FROM tokens WHERE token_hash='{new_hash}'") == "1"
    assert database(f"SELECT COUNT(*) FROM devices WHERE app_id='y-dimensions' AND user_id={int(user_id)} AND token_hash='{new_hash}'") == "1"
    status, _, body = request(api, "/api/auth.php?action=refresh", token=old_token, payload={})
    expect(status, 401, body)
    status, _, body = request(api, "/api/devices.php?action=list", token=old_token)
    expect(status, 401, body)
    status, _, body = request(api, "/api/devices.php?action=list", token=token)
    expect(status, 200, body)

    status, _, body = request(api, "/api/sync.php", token=token, payload={
        "points": 1, "xp": 1, "level": 1, "profile": {},
        "ledger": [{"id": 11, "title": "راتب", "amount": 32.5, "income": True, "category": "other", "at": 10, "currency": "SAR", "note": "تفاصيل", "source": "notification"}],
        "wallets": [{"id": 12, "name": "محفظة", "balance": 32.5, "currency": "SAR"}],
    })
    expect(status, 200, body)
    assert json.loads(body)["synced"]["ledger"] == 1
    assert database(f"SELECT CONCAT(currency, '|', note, '|', source) FROM ledger WHERE user_id={int(user_id)} AND client_id=11") == "SAR|تفاصيل|notification"
    assert database(f"SELECT currency FROM wallets WHERE user_id={int(user_id)} AND client_id=12") == "SAR"

    primary = client()
    status, _, body = request(primary, "/panel/", form={"code": ADMIN})
    expect(status, 200, body)
    assert "لوحة التحكم / الرئيسية" in body
    status, _, users = request(primary, "/panel/?p=users")
    expect(status, 200, users)
    assert "&lt;form&gt;&lt;script&gt;" in users and "<script>alert(1)</script>" not in users

    status, _, body = request(primary, "/panel/?p=developers", form={"csrf": "invalid", "dev_action": "dev_grant", "user_id": user_id})
    expect(status, 403, body)
    status, _, developers = request(primary, "/panel/?p=developers")
    token_csrf = csrf(developers)
    status, _, body = request(primary, "/panel/?p=developers", form={"csrf": token_csrf, "dev_action": "dev_grant", "user_id": user_id, "role": "developer"})
    expect(status, 200, body)
    status, _, body = request(api, "/api/devmode.php?action=status", token=token)
    expect(status, 200, body)
    assert json.loads(body)["developer"] is True
    status, _, body = request(primary, "/panel/?p=developers", form={"csrf": token_csrf, "dev_action": "dev_revoke", "user_id": user_id})
    expect(status, 200, body)
    status, _, body = request(api, "/api/devmode.php?action=status", token=token)
    assert json.loads(body)["developer"] is False

    status, _, body = request(api, "/api/learning.php?action=upload", token=token, payload={"plan_json": "invalid", "site_html": "<html></html>"})
    expect(status, 422, body)
    status, _, body = request(api, "/api/learning.php?action=upload", token=token, payload={"plan_json": "{}", "site_html": "x" * (8 * 1024 * 1024 + 1)})
    expect(status, 413, body)

    plan = {"title": "Test course", "lessons": [{"title": "Lesson"}]}
    status, _, body = request(api, "/api/learning.php?action=upload", token=token, payload={
        "title": "Test course", "plan_json": json.dumps(plan), "course_md": "Course",
        "roadmap_xml": "<roadmap/>", "site_html": "<!doctype html><html><head></head><body>license lesson<script>document.body.dataset.ok=1</script></body></html>"
    })
    expect(status, 201, body)
    plan_id = json.loads(body)["id"]
    status, _, body = request(primary, "/panel/?p=learning", form={"csrf": token_csrf, "learning_action": "publish", "learning_id": plan_id})
    expect(status, 200, body)
    assert "نُشر الموقع التعليمي" in body
    status, _, body = request(api, "/api/learning.php?action=ready")
    expect(status, 200, body)
    published = json.loads(body)["plans"]
    assert published[0]["site_url"] == f"{BASE}/learn/{plan_id}/"
    status, _, body = request(api, f"/learn/{plan_id}/")
    expect(status, 200, body)
    assert 'sandbox="allow-scripts"' in body and "&lt;script&gt;" in body
    status, headers, body = request(api, f"/api/learning.php?action=site&id={plan_id}")
    expect(status, 200, body)
    assert "connect-src 'none'" in headers["Content-Security-Policy"]
    status, _, body = request(api, f"/api/learning.php?action=plan&id={plan_id}")
    expect(status, 200, body)
    assert json.loads(body)["id"] == plan_id
    status, _, body = request(primary, "/panel/?p=learning", form={"csrf": token_csrf, "learning_action": "reject", "learning_id": plan_id})
    expect(status, 200, body)
    assert "رُفضت الخطة" in body
    for name in ("index.html", "course.md", "roadmap.xml", "plan.json"):
        status, _, body = request(api, f"/learn/{plan_id}/{name}")
        expect(status, 404, body)

    # Course catalog, ownership, idempotent enrollment and attendance progress.
    course_payload = {
        "title": "Flutter course",
        "category": "mobile",
        "description": "A complete course",
        "rating": 4.5,
        "lessons_count": 4,
        "quizzes_count": 2,
        "assignments_count": 1,
        "site_url": f"{BASE}/course-demo",
    }
    status, _, body = request(api, "/api/courses.php?action=upload", token=token, payload=course_payload)
    expect(status, 201, body)
    upload_id = json.loads(body)["id"]
    review_payload = {"upload_id": upload_id, "status": "approved", "review_note": "ready"}
    status, _, body = request(api, "/api/courses.php?action=review", payload=review_payload)
    expect(status, 403, body)
    status, _, body = request(api, "/api/courses.php?action=review", payload=review_payload, admin_token=ADMIN)
    expect(status, 200, body)
    course_id = json.loads(body)["course_id"]
    assert course_id > 0

    status, _, body = request(api, "/api/courses.php?action=list")
    expect(status, 200, body)
    assert any(row["id"] == course_id and row["lessons_count"] == 4 for row in json.loads(body)["courses"])
    status, _, body = request(api, f"/api/courses.php?action=detail&id={course_id}")
    expect(status, 200, body)
    assert json.loads(body)["course"]["site_url"] == f"{BASE}/course-demo"

    status, _, body = request(api, "/api/courses.php?action=enroll", token=token, payload={"course_id": course_id})
    expect(status, 201, body)
    enrollment_id = json.loads(body)["enrollment"]["id"]
    status, _, body = request(api, "/api/courses.php?action=enroll", token=token, payload={"course_id": course_id})
    expect(status, 200, body)
    assert json.loads(body)["enrollment"]["id"] == enrollment_id

    attendance_date = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    status, _, body = request(api, "/api/courses.php?action=attendance", token=token, payload={
        "enrollment_id": enrollment_id, "attended_on": attendance_date, "minutes": 30,
    })
    expect(status, 200, body)
    assert json.loads(body)["attendance"]["progress"] == {"days": 1, "minutes": 30}
    status, _, body = request(api, "/api/courses.php?action=attendance", token=token, payload={
        "enrollment_id": enrollment_id, "attended_on": attendance_date, "minutes": 45,
    })
    expect(status, 200, body)
    assert json.loads(body)["attendance"]["progress"] == {"days": 1, "minutes": 45}
    status, _, body = request(api, "/api/courses.php?action=my", token=token)
    expect(status, 200, body)
    enrollment = next(row for row in json.loads(body)["enrollments"] if row["id"] == enrollment_id)
    assert enrollment["progress"] == {"days": 1, "minutes": 45}

    rejected_payload = dict(course_payload, title="Rejected course", site_url=f"{BASE}/rejected-course")
    status, _, body = request(api, "/api/courses.php?action=upload", token=token, payload=rejected_payload)
    expect(status, 201, body)
    rejected_id = json.loads(body)["id"]
    status, _, body = request(api, "/api/courses.php?action=review", payload={
        "upload_id": rejected_id, "status": "rejected", "review_note": "needs work",
    }, admin_token=ADMIN)
    expect(status, 200, body)
    assert json.loads(body)["course_id"] is None
    status, _, body = request(api, "/api/courses.php?action=list")
    assert all(row["title"] != "Rejected course" for row in json.loads(body)["courses"])

    # The panel form performs the same transactional review as the admin API.
    panel_course_payload = dict(course_payload, title="Panel reviewed course", site_url=f"{BASE}/panel-course-demo")
    status, _, body = request(api, "/api/courses.php?action=upload", token=token, payload=panel_course_payload)
    expect(status, 201, body)
    panel_upload_id = json.loads(body)["id"]
    status, _, body = request(primary, "/panel/?p=courses", form={
        "csrf": token_csrf, "panel_action": "course_review", "upload_id": panel_upload_id,
        "status": "approved", "review_note": "approved in panel",
    })
    expect(status, 200, body)
    assert "نُشر الكورس" in body
    status, _, body = request(api, "/api/courses.php?action=list")
    assert any(row["title"] == "Panel reviewed course" for row in json.loads(body)["courses"])

    # Private price offers become public only after three-user consensus.
    price_payload = {
        "product_key": "barcode:123456",
        "product_name": "Price product",
        "country_code": "SA",
        "price": 12.5,
    }
    status, _, body = request(api, "/api/product_prices.php?action=offer", token=token, payload=price_payload)
    expect(status, 200, body)
    assert json.loads(body)["published"] is False
    status, _, body = request(api, "/api/product_prices.php?action=list&country_code=SA")
    assert all(row["product_key"] != "barcode:123456" for row in json.loads(body)["prices"])
    status, _, body = request(api, "/api/product_prices.php?action=mine&country_code=SA", token=token)
    expect(status, 200, body)
    assert json.loads(body)["offers"][0]["published"] is False

    price_tokens = []
    for index in (2, 3):
        status, _, body = request(client(), "/api/auth.php?action=register", payload={
            "name": f"Price user {index}", "email": f"price{index}@example.test", "password": "test-password-123",
        })
        expect(status, 201, body)
        price_tokens.append(json.loads(body)["token"])
    status, _, body = request(api, "/api/product_prices.php?action=offer", token=price_tokens[0], payload=price_payload)
    expect(status, 200, body)
    assert json.loads(body)["published"] is False
    status, _, body = request(api, "/api/product_prices.php?action=offer", token=price_tokens[1], payload=price_payload)
    expect(status, 200, body)
    assert json.loads(body)["published"] is True
    status, _, body = request(api, "/api/product_prices.php?action=list&country_code=SA")
    price_row = next(row for row in json.loads(body)["prices"] if row["product_key"] == "barcode:123456")
    assert price_row["price"] == 12.5 and price_row["offer_count"] == 3 and price_row["source"] == "community"

    # An administrator price has precedence over subsequent community offers.
    status, _, body = request(api, "/api/product_prices.php?action=admin_set", payload=dict(price_payload, price=99))
    expect(status, 403, body)
    status, _, body = request(api, "/api/product_prices.php?action=admin_set", payload=dict(price_payload, price=99), admin_token=ADMIN)
    expect(status, 200, body)
    assert json.loads(body)["price"]["source"] == "admin"
    status, _, body = request(api, "/api/product_prices.php?action=offer", token=token, payload=price_payload)
    expect(status, 200, body)
    assert json.loads(body)["published"] is False
    status, _, body = request(api, "/api/product_prices.php?action=list&country_code=SA&product_key=barcode%3A123456")
    price_row = json.loads(body)["prices"][0]
    assert price_row["price"] == 99 and price_row["source"] == "admin"

    # Remote app settings are public to read and admin-only to change.
    status, _, body = request(api, "/api/app_settings.php?action=get")
    expect(status, 200, body)
    assert json.loads(body)["settings"]["maintenance_mode"] is False
    settings_payload = {
        "maintenance_mode": True,
        "maintenance_message": "Maintenance soon",
        "minimum_version_code": 2,
        "required_update_url": f"{BASE}/update",
        "features": {"alarms": True, "media": False},
    }
    status, _, body = request(api, "/api/app_settings.php?action=update", payload=settings_payload)
    expect(status, 403, body)
    status, _, body = request(api, "/api/app_settings.php?action=update", payload=settings_payload, admin_token=ADMIN)
    expect(status, 200, body)
    settings = json.loads(body)["settings"]
    assert settings["maintenance_mode"] is True and settings["minimum_version_code"] == 2
    assert settings["features"] == {"alarms": True, "media": False}
    status, _, body = request(api, "/api/app_settings.php?action=get")
    assert json.loads(body)["settings"]["maintenance_message"] == "Maintenance soon"
    status, _, body = request(api, "/api/app_settings.php?action=update", payload={
        "features": {"unknown": True},
    }, admin_token=ADMIN)
    expect(status, 422, body)
    status, _, body = request(primary, "/panel/?p=app_settings", form={
        "csrf": token_csrf, "panel_action": "settings_update", "maintenance_mode": "1",
        "maintenance_message": "Panel maintenance", "minimum_version_code": "3",
        "required_update_url": f"{BASE}/update", "feature_alarms": "1", "feature_media": "1",
    })
    expect(status, 200, body)
    status, _, body = request(api, "/api/app_settings.php?action=get")
    panel_settings = json.loads(body)["settings"]
    assert panel_settings["maintenance_message"] == "Panel maintenance"
    assert panel_settings["minimum_version_code"] == 3 and panel_settings["features"]["media"] is True

    # License administration is separate from the user's activation flow.
    status, _, body = request(api, "/api/license.php?action=status", token=token)
    expect(status, 200, body)
    assert json.loads(body)["active"] is False
    status, _, body = request(api, "/api/license.php?action=admin_issue", payload={"user_id": user_id})
    expect(status, 403, body)
    status, _, body = request(api, "/api/license.php?action=admin_issue", payload={"user_id": user_id}, admin_token=ADMIN)
    expect(status, 200, body)
    license_code = json.loads(body)["code"]
    assert license_code.startswith("YD-")
    status, _, body = request(api, "/api/license.php?action=activate", token=token, payload={"code": license_code})
    expect(status, 200, body)
    status, _, body = request(api, "/api/license.php?action=status", token=token)
    assert json.loads(body)["active"] is True
    status, _, body = request(api, "/api/license.php?action=admin_list", admin_token=ADMIN)
    expect(status, 200, body)
    assert any(row["user_id"] == user_id and row["active"] for row in json.loads(body)["licenses"])
    status, _, body = request(api, "/api/license.php?action=admin_revoke", payload={"user_id": user_id}, admin_token=ADMIN)
    expect(status, 200, body)
    assert json.loads(body)["revoked"] is True
    status, _, body = request(primary, "/panel/?p=licenses", form={
        "csrf": token_csrf, "panel_action": "license_issue", "user_id": user_id,
    })
    expect(status, 200, body)
    assert "YD-" in body
    status, _, body = request(api, "/api/license.php?action=status", token=token)
    assert json.loads(body)["active"] is True
    status, _, body = request(primary, "/panel/?p=licenses", form={
        "csrf": token_csrf, "panel_action": "license_revoke", "user_id": user_id,
    })
    expect(status, 200, body)

    # Subscription state is readable by its owner and writable only by admin.
    status, _, body = request(api, "/api/subscriptions.php", token=token)
    expect(status, 200, body)
    assert json.loads(body)["subscription"] is None
    subscription_payload = {"user_id": user_id, "plan": "pro", "status": "active", "duration_days": 30}
    status, _, body = request(api, "/api/subscriptions.php?action=admin_set", payload=subscription_payload)
    expect(status, 403, body)
    status, _, body = request(api, "/api/subscriptions.php?action=admin_set", payload=subscription_payload, admin_token=ADMIN)
    expect(status, 200, body)
    subscription = json.loads(body)["subscription"]
    assert subscription["active"] is True and subscription["ends_at"] - subscription["starts_at"] == 30 * 86400
    status, _, body = request(api, "/api/subscriptions.php", token=token)
    assert json.loads(body)["subscription"]["plan"] == "pro"
    status, _, body = request(api, "/api/subscriptions.php?action=admin_revoke", payload={"user_id": user_id}, admin_token=ADMIN)
    expect(status, 200, body)
    assert json.loads(body)["revoked"] is True
    status, _, body = request(api, "/api/subscriptions.php", token=token)
    assert json.loads(body)["subscription"]["active"] is False
    status, _, body = request(primary, "/panel/?p=licenses", form={
        "csrf": token_csrf, "panel_action": "subscription_set", "user_id": user_id,
        "plan": "pro", "status": "active", "duration_days": "7",
    })
    expect(status, 200, body)
    status, _, body = request(api, "/api/subscriptions.php", token=token)
    assert json.loads(body)["subscription"]["active"] is True
    status, _, body = request(primary, "/panel/?p=licenses", form={
        "csrf": token_csrf, "panel_action": "subscription_revoke", "user_id": user_id,
    })
    expect(status, 200, body)

    # The panel price form writes an administrator price, not a private offer.
    status, _, body = request(primary, "/panel/?p=prices", form={
        "csrf": token_csrf, "panel_action": "price_set", "product_key": "barcode:panel",
        "product_name": "Panel price", "country_code": "EG", "price": "7.25",
    })
    expect(status, 200, body)
    status, _, body = request(api, "/api/product_prices.php?action=list&country_code=EG")
    assert any(row["product_key"] == "barcode:panel" and row["source"] == "admin"
               for row in json.loads(body)["prices"])

    status, _, body = request(api, "/api/content.php?action=manifest")
    expect(status, 200, body)
    manifest = json.loads(body)
    item = next(row for row in manifest["files"] if row["name"] == "app.json")
    status, _, content = request(api, "/api/content.php?action=file&name=app.json")
    expect(status, 200, content)
    assert hashlib.sha256(content.encode()).hexdigest() == item["sha256"]

    # Exercise multiple randomly generated accounts: selecting the ID by token hash
    # avoids accidentally disabling a different administrator in a populated table.
    for index in range(16):
        status, _, body = request(primary, "/panel/?p=developers", form={"csrf": token_csrf, "dev_action": "admin_add", "admin_label": f"Secondary {index}"})
        expect(status, 200, body)
        match = re.search(r'رمز الحساب الجديد[^<]*</h2><pre>([0-9a-f]{48})</pre>', body)
        assert match, f"secondary token was not displayed once (iteration {index})"
        secondary_token = match.group(1)
        token_hash = hashlib.sha256(secondary_token.encode()).hexdigest()
        admin_id = database(f"SELECT id FROM panel_admins WHERE token_hash='{token_hash}' AND active=1")
        assert admin_id.isdigit(), f"new administrator not found (iteration {index})"
        assert f'name="admin_id" value="{admin_id}"' in body, "new administrator missing from panel"
        secondary_clients = [client() for _ in range(3)]
        for secondary in secondary_clients:
            status, _, body = request(secondary, "/panel/", form={"code": secondary_token})
            expect(status, 200, body)
            assert "لوحة التحكم / الرئيسية" in body, f"secondary login failed (iteration {index})"
        status, _, body = request(primary, "/panel/?p=developers", form={"csrf": token_csrf, "dev_action": "admin_drop", "admin_id": admin_id})
        expect(status, 200, body)
        assert "عُطّل حساب المشرف." in body, f"admin disable did not succeed (iteration {index})"
        assert database(f"SELECT active FROM panel_admins WHERE id={int(admin_id)}") == "0", "admin is still active in database"
        for secondary, path in zip(secondary_clients, ("/panel/?p=users", "/admin.php", "/admin/")):
            status, _, body = request(secondary, path)
            expect(status, 200, body)
            assert 'name="code"' in body, f"revoked session remained active on {path} (iteration {index}, admin {admin_id})"

    # Separate sessions prove each entry point reloads the rotated config itself.
    legacy_file, legacy_folder = client(), client()
    for account, path in ((legacy_file, "/admin.php"), (legacy_folder, "/admin/")):
        status, _, body = request(account, path, form={"code": ADMIN})
        expect(status, 200, body)
        assert 'name="code"' not in body, f"primary login failed on {path}"
    old = CONFIG.read_text()
    assert ADMIN in old
    CONFIG.write_text(old.replace(ADMIN, ADMIN + "-rotated"))
    for account, path in ((primary, "/panel/?p=users"), (legacy_file, "/admin.php"), (legacy_folder, "/admin/")):
        status, _, body = request(account, path)
        expect(status, 200, body)
        assert 'name="code"' in body, f"rotated token did not invalidate session on {path}"

    # Logout revokes the server session as well as clearing the local Flutter store.
    status, _, body = request(api, "/api/auth.php?action=logout", token=token, payload={})
    expect(status, 200, body)
    status, _, body = request(api, "/api/devices.php?action=list", token=token)
    expect(status, 401, body)
    print("Panel integration checks passed: MySQL sync, token rotation/logout, currencies, XSS, CSRF, learning publication and session revocation.")


if __name__ == "__main__":
    main()
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
