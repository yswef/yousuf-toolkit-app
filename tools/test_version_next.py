#!/usr/bin/env python3
"""Regression checks for the project's 0..9 patch rollover rule."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from version_next import next_version, select_release_version


class VersionNextTest(unittest.TestCase):
    def test_patch_increments_through_nine(self):
        self.assertEqual("0.26.9", next_version("0.26.8"))

    def test_patch_nine_rolls_to_next_minor(self):
        self.assertEqual("0.27.0", next_version("0.26.9"))

    def test_0299_rolls_to_0300(self):
        self.assertEqual("0.30.0", next_version("0.29.9"))

    def test_prerelease_suffix_is_ignored_for_next_version(self):
        self.assertEqual("1.3.0", next_version("1.2.9-beta.3"))

    def test_release_keeps_explicit_unpublished_target(self):
        self.assertEqual(("0.29.6", 2906), select_release_version("0.29.6", 2906, ["v0.29.5"]))

    def test_release_advances_from_published_current_config(self):
        self.assertEqual(("0.29.6", 2906), select_release_version("0.29.5", 2905, ["v0.29.5"]))

    def test_release_does_not_regress_when_config_is_stale(self):
        self.assertEqual(("0.29.6", 2906), select_release_version("0.26.0", 2600, ["v0.29.5"]))

    def test_release_skips_taken_versions_and_rolls_over(self):
        self.assertEqual(("0.30.0", 3000), select_release_version("0.29.9", 2909, ["v0.29.9"]))

    def test_release_code_is_at_least_configured_code(self):
        self.assertEqual(("0.29.6", 3001), select_release_version("0.29.6", 3001, ["v0.29.5"]))

    def test_zero_version_increments(self):
        self.assertEqual("0.0.1", next_version("0.0.0"))


if __name__ == "__main__":
    unittest.main()
