# -*- coding: utf-8 -*-
import re
import sys
import unittest
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
sys.path.insert(0, str(TOOLS))

import build_data  # noqa: E402
import update_ui_map  # noqa: E402
from ideas_data import IDEAS_RAW  # noqa: E402


class BuildDataTests(unittest.TestCase):
    def test_repository_paths_resolve_after_the_documentation_move(self):
        expected_root = Path(__file__).resolve().parents[3]
        self.assertEqual(build_data.ROOT, expected_root)
        self.assertEqual(
            build_data.UI_MAP,
            expected_root / "05-websites-and-documentation/project-plan-hub/ui-map.json",
        )
        self.assertEqual(
            build_data.OUT,
            expected_root / "05-websites-and-documentation/project-plan-hub/data.js",
        )
        self.assertEqual(update_ui_map.ROOT, expected_root)
        self.assertEqual(update_ui_map.UI_MAP, build_data.UI_MAP)
        self.assertTrue(build_data.UI_MAP.is_file())

    def test_active_requirements_have_complete_plain_language_guidance(self):
        requirements = build_data.REQUIREMENTS
        ids = [item["id"] for item in requirements]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(ids, sorted(ids, key=lambda value: int(value[1:])))
        self.assertTrue({"why", "benefit", "terms", "steps", "verify", "state"} <= requirements[0].keys())
        for item in requirements:
            with self.subTest(requirement=item["id"]):
                self.assertTrue(item["why"].strip())
                self.assertTrue(item["benefit"].strip())
                self.assertTrue(item["terms"])
                self.assertTrue(item["steps"])
                self.assertTrue(item["verify"].strip())

    def test_completed_items_are_removed_and_recurring_release_rule_is_preserved(self):
        ids = {item["id"] for item in build_data.REQUIREMENTS}
        self.assertTrue({"R08", "R27", "R37", "R39"}.isdisjoint(ids))
        self.assertIn("R33", ids)
        self.assertIn("applyBudgetRolloverIfNeeded", next(item for item in build_data.REQUIREMENTS if item["id"] == "R33")["why"])
        rules = (build_data.ROOT / "05-websites-and-documentation/docs/dev/RULES.md").read_text(encoding="utf-8")
        self.assertNotIn("R20", ids)
        self.assertIn("R20", rules)
        self.assertIn("بعد كل إصدار", rules)
        self.assertIn("التزام توثيقي مستمر", rules)
        self.assertIn("R40", ids)
        self.assertIn("R41", ids)

    def test_r33_scope_is_budget_rollover_only_and_monthly_pdf_remains(self):
        r33 = next(item for item in build_data.REQUIREMENTS if item["id"] == "R33")
        self.assertIn("MonthlyReport.kt", r33["why"])
        self.assertIn("ExtraRecord", r33["why"])
        self.assertIn("ledger", r33["why"])
        self.assertIn("خارج نطاق R33", r33["why"])
        self.assertTrue(all("ledger" not in step["text"] for step in r33["steps"]))
        self.assertTrue(all("الوجبة" not in step["text"] and "meal" not in step["text"].lower() for step in r33["steps"]))
        self.assertNotIn("الوجبة", r33["benefit"])
        self.assertNotIn("الوجبة", r33["verify"])

    def test_money_tools_are_mapped_to_menu_and_dialogs_not_a_moneypro_route(self):
        screens, _, _ = build_data.load_screens()
        by_name = {screen["name"]: screen for screen in screens}
        self.assertNotIn("MoneyProScreen", by_name)
        money = by_name["MoneyScreen"]
        self.assertNotIn('data-goto="MoneyProScreen"', money["html"])
        self.assertIn('data-goto="MoneyToolsMenuDialog"', money["html"])
        self.assertIn('data-goto="MoneyToolDialog"', money["html"])
        self.assertIn('data-goto="MoneySettingsDialog"', money["html"])
        self.assertTrue(any(item["name"] == "MoneyToolsMenuButton" and item["goto"] == "MoneyToolsMenuDialog" for item in money["elements"]))
        self.assertTrue(any(item["name"] == "MoneyToolsHostDialog" and item["goto"] == "MoneyToolDialog" for item in money["elements"]))
        tools_group = next(item for item in by_name["ToolsTab"]["elements"] if item["name"] == "ToolGroupCardMoney")
        self.assertIn("MoneyScreen", tools_group["note"])
        popups = {entry[0]: entry for entry in build_data.POPUPS}
        self.assertIn("MoneyToolsMenuDialog", popups)
        self.assertIn("MoneyToolDialog", popups)
        self.assertIn("MoneySettingsDialog", popups)
        for tool in ("المشتريات المرغوبة", "المصروفات المتكررة", "أهداف الادخار", "مصارفة العملة", "التحويل بين المحافظ", "الميزانية", "أسعار المنتجات", "خطط الوجبات", "محوّل الوحدات"):
            with self.subTest(tool=tool):
                self.assertIn(tool, popups["MoneyToolsMenuDialog"][3])
        self.assertIn("MoneyToolsHost", popups["MoneyToolDialog"][3])

    def test_idea_bank_has_thirty_new_quality_ideas_without_duplicate_titles(self):
        self.assertEqual(len(IDEAS_RAW["إدارة الخطة ومراجعة الجودة"]), 30)
        self.assertGreaterEqual(sum(map(len, IDEAS_RAW.values())), 300)

        def normalize(value):
            value = value.casefold().replace("ـ", "")
            value = value.replace("–", "-").replace("—", "-")
            return re.sub(r"[\W_]+", "", value, flags=re.UNICODE)

        titles = [normalize(title) for ideas in IDEAS_RAW.values() for title, _ in ideas]
        self.assertEqual(len(titles), len(set(titles)))

    def test_future_ideas_are_separate_or_pending_when_scope_is_uncertain(self):
        ideas = {item["id"]: item for item in build_data.WILD_IDEAS}
        self.assertTrue({f"W{i:02d}" for i in range(4, 12)} <= ideas.keys())
        for idea_id in ("W04", "W05", "W06", "W07"):
            self.assertEqual(ideas[idea_id]["scope"], "separate_app")
        self.assertEqual(ideas["W08"]["scope"], "scope_pending")
        self.assertEqual(ideas["W11"]["scope"], "scope_pending")
        for item in build_data.WILD_IDEAS:
            self.assertIn("حدود النطاق:", build_data.wild_prompt(item))

    def test_review_alerts_have_evidence_sources(self):
        self.assertGreaterEqual(len(build_data.REVIEW_ALERTS), 4)
        alerts = {item["id"]: item for item in build_data.REVIEW_ALERTS}
        self.assertIn("review-budget-rollover", alerts)
        self.assertIn("Store.kt", alerts["review-budget-rollover"]["source"])
        self.assertIn("خارج نطاق R33", alerts["review-budget-rollover"]["message"])
        self.assertNotIn("تسجيل تكلفة الوجبة مرة واحدة", alerts["review-budget-rollover"]["message"])
        self.assertIn("review-version-drift", alerts)
        version_message = alerts["review-version-drift"]["message"]
        for evidence in ("0.29.6", "2906", "v0.29.5", "v0.29.6", "v0.30.0", "Pre-release", "2026-12-11", "2026-12-16", "2026-12-18", "ba5fe95"):
            self.assertIn(evidence, version_message)
        self.assertIn("gh release view v0.29.5", alerts["review-version-drift"]["source"])
        self.assertIn("gh release view v0.29.6", alerts["review-version-drift"]["source"])
        self.assertIn("git ls-remote --tags origin", alerts["review-version-drift"]["source"])
        self.assertIn("review-reference-assets", alerts)
        self.assertIn("1,282", alerts["review-reference-assets"]["message"])
        for alert in build_data.REVIEW_ALERTS:
            with self.subTest(alert=alert["id"]):
                self.assertEqual(alert["severity"], "warning")
                self.assertTrue(alert["source"].strip())
                self.assertTrue(alert["message"].strip())


if __name__ == "__main__":
    unittest.main()
