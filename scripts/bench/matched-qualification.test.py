import importlib.util
import pathlib
import unittest

spec = importlib.util.spec_from_file_location("matched", pathlib.Path(__file__).with_name("matched-qualification.py"))
matched = importlib.util.module_from_spec(spec)
spec.loader.exec_module(matched)


class CandidateIdentityTests(unittest.TestCase):
    def test_exact_candidate(self):
        head = "a" * 40
        tree = "b" * 40
        self.assertEqual(matched.resolve_refs(head, tree, head)["B"], (head, tree))

    def test_stale_candidate(self):
        with self.assertRaises(ValueError):
            matched.resolve_refs("a" * 40, "b" * 40, "c" * 40)

    def test_short_identity(self):
        with self.assertRaises(ValueError):
            matched.resolve_refs("a", "b" * 40, "a")


class StrictBlocksTests(unittest.TestCase):
    def rows(self):
        return [{"label": label, "arm": label[-1], "exit": 0,
                 "absolute_failures": [], "size_failures": []}
                for label in ("1-A", "2-B", "3-B", "4-A")]

    def test_all_blocks_pass(self):
        self.assertEqual(matched.strict_blocks(self.rows()), (True, True))

    def test_baseline_failure_blocks_environment(self):
        rows = self.rows()
        rows[0]["absolute_failures"] = ["cold.p50"]
        self.assertEqual(matched.strict_blocks(rows), (False, True))

    def test_candidate_failure_is_not_hidden(self):
        rows = self.rows()
        rows[2]["size_failures"] = ["sdk"]
        self.assertEqual(matched.strict_blocks(rows), (True, False))

    def test_incomplete_duplicate_or_wrong_arm(self):
        rows = self.rows()
        for invalid in (rows[:-1], [rows[0]] * 4, rows[::-1]):
            with self.assertRaises(AssertionError):
                matched.strict_blocks(invalid)
        rows[0]["arm"] = "B"
        with self.assertRaises(AssertionError):
            matched.strict_blocks(rows)


if __name__ == "__main__":
    unittest.main()
