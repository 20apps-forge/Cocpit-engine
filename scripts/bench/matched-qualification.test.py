import importlib.util
import json
import tempfile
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


class GeneratedOutputTests(unittest.TestCase):
    def inventories(self):
        old = {matched.CORE_PREFIX + p: "a" * 64
               for p in matched.CORE_RUNTIME | matched.CORE_DECLARATIONS |
               {"chunk-3H5VUK2A.js", "chunk-3H5VUK2A.js.map"}}
        new = {matched.CORE_PREFIX + p: "a" * 64
               for p in matched.CORE_RUNTIME | matched.CORE_DECLARATIONS |
               {"chunk-ABCDEFGH.js", "chunk-ABCDEFGH.js.map"}}
        new[matched.CORE_PREFIX + "index.cjs"] = "b" * 64
        for p, pair in matched.SDK_HASH_PAIRS.items():
            old[matched.SDK_PREFIX + p], new[matched.SDK_PREFIX + p] = pair
        old["pnpm-lock.yaml"] = new["pnpm-lock.yaml"] = "c" * 64
        return old, new

    def test_exact_inventory_and_mapped_chunk(self):
        old, new = self.inventories()
        mapping = matched.validate_generated_diffs(old, new)
        self.assertEqual(len(mapping), 24)
        self.assertEqual(mapping[matched.CORE_PREFIX + "chunk-3H5VUK2A.js"],
                         matched.CORE_PREFIX + "chunk-ABCDEFGH.js")

    def test_rejects_added_missing_and_unrelated_outputs(self):
        for path in ("packages/core/dist/extra.js", "packages/react/dist/index.js",
                     "scripts/bench/fixtures/new.mjs", "packages/sdk/dist/extra.js"):
            old, new = self.inventories()
            new[path] = "d" * 64
            with self.assertRaises(AssertionError):
                matched.validate_generated_diffs(old, new)
        old, new = self.inventories()
        del new[matched.CORE_PREFIX + "chunk-ABCDEFGH.js.map"]
        with self.assertRaises(AssertionError):
            matched.validate_generated_diffs(old, new)

    def test_rejects_public_declaration_sdk_and_lock_drift(self):
        for path in (matched.CORE_PREFIX + "index.d.ts",
                     matched.SDK_PREFIX + "cocpit-sdk.iife.js", "pnpm-lock.yaml"):
            old, new = self.inventories()
            new[path] = "d" * 64
            with self.assertRaises(AssertionError):
                matched.validate_generated_diffs(old, new)


    def test_map_provenance_references_and_empty_index_map(self):
        old, new = self.inventories()
        mapping = matched.validate_generated_diffs(old, new)
        with tempfile.TemporaryDirectory() as folder:
            paths = {arm: pathlib.Path(folder) / arm for arm in ("A", "B")}
            for arm, inventory in (("A", old), ("B", new)):
                root = paths[arm]
                chunk = matched.core_inventory(inventory)
                for name in inventory:
                    if not name.startswith(matched.CORE_PREFIX):
                        continue
                    path = root / name
                    path.parent.mkdir(parents=True, exist_ok=True)
                    if name.endswith(".map"):
                        data = {"file": path.name[:-4], "sources": []}
                        if path.name == chunk + ".map":
                            source = root / "packages/core/src/proxy.ts"
                            source.parent.mkdir(parents=True, exist_ok=True)
                            source.write_text("old" if arm == "A" else "new")
                            data["sources"] = ["../src/proxy.ts"]
                            data["sourcesContent"] = [source.read_text()]
                        path.write_text(json.dumps(data))
                    elif name.endswith((".d.ts", ".d.cts")):
                        path.write_text("engine-DJcqkr8A")
                    else:
                        path.write_text(chunk)
            self.assertEqual(len(matched.verify_core_maps(paths, old, new, mapping)), 24)
            path = paths["B"] / matched.CORE_PREFIX / "chunk-ABCDEFGH.js.map"
            good = json.loads(path.read_text())
            bad = dict(good)
            del bad["sourcesContent"]
            path.write_text(json.dumps(bad))
            with self.assertRaises(AssertionError):
                matched.verify_core_maps(paths, old, new, mapping)
            path.write_text(json.dumps(good))
            (paths["B"] / matched.CORE_PREFIX / "index.js").write_text("chunk-INVALID0.js")
            with self.assertRaises(AssertionError):
                matched.verify_core_maps(paths, old, new, mapping)


if __name__ == "__main__":
    unittest.main()
