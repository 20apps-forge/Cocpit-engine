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


if __name__ == "__main__":
    unittest.main()
