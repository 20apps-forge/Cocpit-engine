import hashlib, json, os, pathlib, subprocess, time, math, platform, re

root = pathlib.Path.cwd()
ev = root / "matched-perf-evidence"


def cmd(args, cwd=root):
    return subprocess.check_output(args, cwd=cwd, text=True).strip()
def resolve_refs(head, tree, expected):
    if head != expected or not re.fullmatch(r"[0-9a-f]{40}", head) or not re.fullmatch(r"[0-9a-f]{40}", tree):
        raise ValueError("Candidate identity mismatch")
    return {"A": ("f64e49a871e7771f22e065a386567b0ad0eccc01", "5da983be149b37311d91c4ef0942474a7af3ffba"), "B": (head, tree)}

def run(args, cwd, log):
    with (ev / log).open("w") as f:
        return subprocess.run(args, cwd=cwd, stdout=f, stderr=subprocess.STDOUT).returncode
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def save(name, data):
    (ev / name).write_text(json.dumps(data, indent=2) + "\n")
def snapshot():
    result = {"monotonic":time.monotonic(),"load":os.getloadavg(),"cpu_count":os.cpu_count(),"affinity":sorted(os.sched_getaffinity(0))}
    for name in ("/proc/stat","/proc/pressure/cpu","/proc/pressure/memory","/sys/fs/cgroup/cpu.stat","/sys/fs/cgroup/cpu.max","/sys/fs/cgroup/memory.events"):
        p = pathlib.Path(name)
        if p.is_file():
            result[name] = p.read_text()
    return result



CORE_PREFIX = "packages/core/dist/"
SDK_PREFIX = "packages/sdk/dist/"
# Frozen observed SDK changes from accepted CI 47250595855.
SDK_HASH_PAIRS = {
    "cocpit-sdk.auto.js": ("24fe414749c658ccfd4b65c80cabb31597e99fa202f6eb6fa0c3b13c8d21c685", "9b928328d1373e97e4a5de343310f672b74eca35ddf9de5d534c2b37a939d3a1"),
    "cocpit-sdk.auto.js.map": ("30ab6e1baecccc47de7c7548e40dc51b8758abd23ee08ec7a6ab7ea69a1eee80", "f843a03de7e24695caff1cc9c0e845a5c22205a2ab40b1582fa825d5a90ff802"),
    "cocpit-sdk.cjs": ("779e030f6d75b2435cdc2eeb58629b973444f60f5f9d655189ce6c5ec53a7955", "d8282efa284251bf5f0c9a11cb4ba9569d4e2ccf18bb8de52145e4e7a7757ff6"),
    "cocpit-sdk.cjs.map": ("f8b52ce7ea142df2f746090260346e5b239264dadad21fba21581c433ba623ed", "ee90e5a75dcfea80cd0c70b709478f9864731c2c2030e53660e6a502e6871ebe"),
    "cocpit-sdk.iife.js": ("4b3a968d9afaaf54b4973ee9acc090bb85f6cdd5ba46bb7b1e022671d26fd90c", "393ec928e1e9e4684184de0d1881e804e9780dd7dc519978733a72c060771471"),
    "cocpit-sdk.iife.js.map": ("13ab5e8f10d31ee7532e9d5b21596c846ba405e09d973f67067055c73b364095", "281c38c475d6bfa236e9500d6c54f01a2f9f88c6f46c7365c1a6cdad9b848eda"),
    "cocpit-sdk.js": ("f21a3d428830b363f4a7772fed8f7ac9b44372754ea5520cb2f9843685ef9af8", "8b4ec378d86f62b5f4dd1999dd602722439cc559f86ff017ef8c28883fffaeef"),
    "cocpit-sdk.js.map": ("90e4330d30abe1235682b404bea106778a71c60d34f498710916b8d905c37834", "043a0094d1421fbdc3b2f9481086a07e707ddd1b2b699ea9080331d0b3187986"),
    "index.d.cts": ("9c8c5966eb608dbfb8bd4becdf95f2df125c5a4c38e5cd1e82994be4d99a8e53", "a580b1dd5c207254c33f604694a253e0fe2dd84f4247cf9010c1a709310494ef"),
    "index.d.ts": ("9c8c5966eb608dbfb8bd4becdf95f2df125c5a4c38e5cd1e82994be4d99a8e53", "a580b1dd5c207254c33f604694a253e0fe2dd84f4247cf9010c1a709310494ef"),
}
CORE_RUNTIME = {stem + suffix for stem in ("index", "adapters/node", "adapters/cloudflare")
                for suffix in (".js", ".js.map", ".cjs", ".cjs.map")}
CORE_RUNTIME |= {"index.worker.js", "adapters/cloudflare.worker.js"}
CORE_DECLARATIONS = {stem + suffix for stem in ("index", "adapters/node", "adapters/cloudflare", "engine-DJcqkr8A")
                     for suffix in (".d.ts", ".d.cts")}
F12_SOURCE = {"packages/core/src/proxy.ts", "packages/core/src/engine.ts"}
F12_SCOPE = F12_SOURCE | {
    "packages/core/src/proxy.test.ts", "packages/core/src/engine.test.ts",
    "examples/node-express/__tests__/integration.test.ts",
    "scripts/bench/matched-qualification.py", "scripts/bench/matched-qualification.test.py",
    "notes/FINAL-RECOVERY-01.md", "notes/003_PHASE_PROGRESS_LOG.md",
    "notes/005_ACTUAL_IMPLEMENTATION_LEDGER.md", "notes/006_EXACT_SCOPE_AND_CODE_PATCH_REFERENCE.md",
    "notes/007_FINAL_ACCEPTANCE_AND_RESUME.md", "notes/01-CURRENT-STATE.md",
    "project/FINAL-RECOVERY-01.md", "scripts/bench/README.md",
    "notes/BASELINE/MANIFEST.md", "notes/BASELINE/2026-12-04_S06_FINAL_ACCEPTANCE_FREEZE.md",
}


def core_inventory(hashes):
    names = {p[len(CORE_PREFIX):] for p in hashes if p.startswith(CORE_PREFIX)}
    chunks = {p for p in names if re.fullmatch(r"chunk-[A-Z0-9]{8}\.js", p)}
    assert len(chunks) == 1, names
    chunk = next(iter(chunks))
    assert names == CORE_RUNTIME | CORE_DECLARATIONS | {chunk, chunk + ".map"}, names
    return chunk


def validate_generated_diffs(a, b):
    old_chunk, new_chunk = core_inventory(a), core_inventory(b)
    assert old_chunk == "chunk-3H5VUK2A.js"
    assert old_chunk != new_chunk, "Expected corrected core runtime output"
    mapping = {CORE_PREFIX + p: CORE_PREFIX + p for p in CORE_RUNTIME | CORE_DECLARATIONS}
    mapping[CORE_PREFIX + old_chunk] = CORE_PREFIX + new_chunk
    mapping[CORE_PREFIX + old_chunk + ".map"] = CORE_PREFIX + new_chunk + ".map"
    for p in CORE_DECLARATIONS:
        assert a[CORE_PREFIX + p] == b[CORE_PREFIX + p], ("Public declaration drift", p)
    for p, pair in SDK_HASH_PAIRS.items():
        assert (a.get(SDK_PREFIX + p), b.get(SDK_PREFIX + p)) == pair, ("SDK drift", p)
    excluded_a = set(mapping) | {SDK_PREFIX + p for p in SDK_HASH_PAIRS}
    excluded_b = set(mapping.values()) | {SDK_PREFIX + p for p in SDK_HASH_PAIRS}
    assert {p: h for p, h in a.items() if p not in excluded_a} == {
        p: h for p, h in b.items() if p not in excluded_b
    }, "Unrelated package or benchmark input drift"
    return mapping


def verify_core_maps(paths, a, b, mapping):
    records = []
    old_chunk = core_inventory(a)
    new_chunk = core_inventory(b)
    for old, new in sorted(mapping.items()):
        records.append({"old": old, "new": new, "sha256_before": a[old], "sha256_after": b[new]})
        if not old.endswith(".map"):
            continue
        maps = []
        for arm, name in (("A", old), ("B", new)):
            path = paths[arm] / name
            data = json.loads(path.read_text())
            assert data["file"] == path.name[:-4]
            source_content = data.get("sourcesContent", [])
            assert len(data["sources"]) == len(source_content)
            sources = {}
            for source, content in zip(data["sources"], source_content):
                src = (path.parent / source).resolve()
                relative = src.relative_to(paths[arm].resolve()).as_posix()
                assert relative.startswith("packages/core/src/") and relative not in sources
                assert content == src.read_text(encoding="utf-8"), ("Source map provenance", relative)
                sources[relative] = content
            maps.append(sources)
        assert set(maps[0]) == set(maps[1]), ("Source map inventory drift", old)
        assert all(maps[0][p] == maps[1][p] for p in maps[0] if p not in F12_SOURCE)
    for arm, chunk in (("A", old_chunk), ("B", new_chunk)):
        for entry in ("index.js", "adapters/node.js", "adapters/cloudflare.js"):
            text = (paths[arm] / CORE_PREFIX / entry).read_text()
            assert set(re.findall(r"chunk-[A-Z0-9]{8}\.js", text)) == {chunk}, ("Chunk reference", entry)
        for entry in ("index.d.ts", "index.d.cts", "adapters/node.d.ts", "adapters/node.d.cts",
                      "adapters/cloudflare.d.ts", "adapters/cloudflare.d.cts"):
            text = (paths[arm] / CORE_PREFIX / entry).read_text()
            assert set(re.findall(r"engine-[A-Za-z0-9]{8}", text)) == {"engine-DJcqkr8A"}
    return records


def strict_blocks(results):
    assert [row["label"] for row in results] == ["1-A", "2-B", "3-B", "4-A"], "Incomplete ABBA"
    for row in results:
        assert row["arm"] == row["label"][-1]
        assert type(row["exit"]) is int and row["exit"] in (0, 1)
    return tuple(all(row["exit"] == 0 and not row["absolute_failures"] and not row["size_failures"]
                     for row in results if row["arm"] == arm) for arm in ("A", "B"))


def main():
    tmp = pathlib.Path(os.environ["RUNNER_TEMP"])
    ev.mkdir(exist_ok=True)
    save("runner.json", {"node":cmd(["node","--version"]),"pnpm":cmd(["pnpm","--version"]),"kernel":platform.release(),"image":os.environ.get("ImageVersion"),"cpu_models":sorted(set(l.split(":",1)[1].strip() for l in pathlib.Path("/proc/cpuinfo").read_text().splitlines() if l.startswith("model name"))),"initial":snapshot(),"workflow":cmd(["git","rev-parse","HEAD"]),"workflow_tree":cmd(["git","rev-parse","HEAD^{tree}"])})
    assert cmd(["git","rev-parse","HEAD"]) == os.environ["GITHUB_SHA"]
    refs = resolve_refs(cmd(["git","rev-parse","HEAD"]), cmd(["git","rev-parse","HEAD^{tree}"]), os.environ["GITHUB_SHA"])
    (ev / "provenance.txt").write_text(
        f"commit={refs['B'][0]}\ntree={refs['B'][1]}\n"
        f"run={os.environ['GITHUB_RUN_ID']}\nattempt={os.environ['GITHUB_RUN_ATTEMPT']}\n")
    assert os.environ["GITHUB_RUN_ATTEMPT"] == "1", "No favorable timing retries"
    assert cmd(["node", "--version"]) == "v20.20.2"
    assert cmd(["pnpm", "--version"]) == "9.15.0"
    paths = {k: tmp / ("cocpit-perf-" + k) for k in refs}
    for arm,(ref,tree) in refs.items():
        p=paths[arm]
        assert not p.exists()
        subprocess.run(["git","worktree","add","--detach",str(p),ref],check=True)
        assert cmd(["git","rev-parse","HEAD"],p)==ref
        assert cmd(["git","rev-parse","HEAD^{tree}"],p)==tree
        assert run(["pnpm","install","--frozen-lockfile"],p,arm+"-install.log")==0
        assert run(["pnpm","exec","turbo","run","build","--filter=@cocpit/*","--force"],p,arm+"-build.log")==0
        assert cmd(["git","diff","--name-only"],p)==""
    def hashes(p):
        result={}
        for pkg in ("core","config","types","sdk","react","cli"):
            folder=p/"packages"/pkg/"dist"
            assert folder.is_dir(), str(folder)
            for f in sorted(folder.rglob("*")):
                if f.is_file():
                    result[str(f.relative_to(p))]=sha(f)
        for f in sorted((p/"scripts"/"bench").rglob("*")):
            if f.is_file() and f.suffix in (".ts",".mjs",".js",".json") and f.name not in ("baselines.json", "qualification.mjs", "qualification.test.mjs", "run-all.ts", "report.ts"):
                result[str(f.relative_to(p))]=sha(f)
        result["pnpm-lock.yaml"]=sha(p/"pnpm-lock.yaml")
        return result
    a,b=(hashes(paths[k]) for k in ("A","B"))
    diff=[p for p in sorted(set(a)|set(b)) if a.get(p)!=b.get(p)]
    save("input-hashes.json",{"A":a,"B":b,"different":diff,"qualification_wrapper_changes":["run-all.ts","report.ts","qualification.mjs","qualification.test.mjs"]})
    source_diff = set(cmd(["git", "diff", "--name-only",
                           "7508586661166807157baf7603fd2d49b802e561", refs["B"][0]]).splitlines())
    assert F12_SOURCE.intersection(source_diff) and source_diff <= F12_SCOPE, source_diff
    mapping = validate_generated_diffs(a, b)
    save("f12-generated-output-mapping.json", verify_core_maps(paths, a, b, mapping))
    frozen=json.loads((paths["B"]/"scripts/bench/baselines.json").read_text())
    original = subprocess.check_output(["git", "show", "dde44e7b71c86a0051200ceeb9f2d3aea915caf5:scripts/bench/baselines.json"], cwd=root)
    assert (paths["B"] / "scripts/bench/baselines.json").read_bytes() == original
    (ev / "frozen-baselines.raw.json").write_bytes(original)
    config_raw = subprocess.check_output(["git", "show", "f64e49a871e7771f22e065a386567b0ad0eccc01:scripts/bench/size-limit.config.json"], cwd=root)
    assert all((paths[k] / "scripts/bench/size-limit.config.json").read_bytes() == config_raw for k in refs)
    (ev / "frozen-size-config.raw.json").write_bytes(config_raw)
    targets = json.loads(config_raw)["targets"]
    save("frozen-thresholds.json",frozen)
    limits={"cold.p50":frozen["baselines"]["coldStartNode"]["p50Ms"]*frozen["tolerance"]["coldStartP50Multiplier"],"node.p50":frozen["baselines"]["latencyNode"]["p50Ms"]*frozen["tolerance"]["latencyNodeP50Multiplier"],"node.p95":frozen["baselines"]["latencyNode"]["p95Ms"]*frozen["tolerance"]["latencyNodeP95Multiplier"],"cf.p50":frozen["baselines"]["latencyCf"]["p50Ms"]*frozen["tolerance"]["latencyCfP50Multiplier"],"cf.p95":frozen["baselines"]["latencyCf"]["p95Ms"]*frozen["tolerance"]["latencyCfP95Multiplier"]}
    def check_sample(sample, count, key):
        assert not sample.get("truncated", False)
        values=sample[key]
        assert sample["runs"]==len(values)==count and all(math.isfinite(x) and x>0 for x in values)
        if count==1000:
            assert sample["warmupRuns"]==100
        for field,pct in (("p50Ms",.5),("p95Ms",.95),("p99Ms",.99)):
            assert abs(sample[field]-sorted(values)[math.ceil(count*pct)-1])<0.0011,(field,sample[field])
    results=[]
    for i,arm in enumerate(("A","B","B","A"),1):
        p=paths[arm]
        label=f"{i}-{arm}"
        archive=p/"notes"/"benchmarks"
        existing=set(archive.glob("*.json"))
        before=snapshot()
        rc=run(["pnpm","bench"],p,label+".log")
        after=snapshot()
        files=set(archive.glob("*.json"))-existing
        assert len(files)==1,(label,rc,files)
        f=files.pop()
        raw=f.read_bytes()
        (ev/(label+"-raw.json")).write_bytes(raw)
        j=json.loads(raw)
        assert len(j["commit"]) >= 7 and refs[arm][0].startswith(j["commit"])
        assert j["node"] == "v20.20.2" and j["platform"] == "linux-x64"
        check_sample(j["coldStartNode"],10,"runsMs")
        check_sample(j["latencyNode"],1000,"samplesMs")
        check_sample(j["latencyCf"],1000,"samplesMs")
        assert len(j["bundleSizes"])==9
        values={"cold.p50":j["coldStartNode"]["p50Ms"],"node.p50":j["latencyNode"]["p50Ms"],"node.p95":j["latencyNode"]["p95Ms"],"cf.p50":j["latencyCf"]["p50Ms"],"cf.p95":j["latencyCf"]["p95Ms"]}
        failures=[k for k,v in values.items() if v>limits[k]]
        size_fail=[]
        for target in targets:
            matches=[x for x in j["bundleSizes"] if x["target"] == target]
            assert len(matches)==1, target
            x=matches[0]
            assert x["limitGzip"]==target["limitGzip"]
            assert math.isfinite(x["actualGzip"]) and x["actualGzip"]>=0
            assert x["status"] in ("ok","warning","fail")
            if x["status"]=="fail" or x["actualGzip"]>x["limitGzip"] or x["actualGzip"]==0:
                size_fail.append(target["package"]+":"+target["entry"])
        if arm=="B":
            assert (rc==0)==(not failures and not size_fail)
        assert rc in (0,1)
        row={"label":label,"arm":arm,"source":refs[arm][0],"tree":refs[arm][1],"raw_sha256":hashlib.sha256(raw).hexdigest(),"exit":rc,"metrics":values,"absolute_failures":failures,"size_failures":size_fail,"before":before,"after":after}
        results.append(row)
        save("comparison.json",{"sequence":"ABBA","limits":limits,"samples":results,"complete":len(results)==4})
        print(label,values,"failures",failures,"exit",rc,flush=True)
    environment, candidate = strict_blocks(results)
    passed = environment and candidate
    save("comparison.json", {"sequence":"ABBA","limits":limits,"samples":results,"complete":True,
                            "environment_pass":environment,"candidate_pass":candidate})
    (ev / "bench.log").write_text(
        "\n".join(f"{r['label']} exit={r['exit']} failures={r['absolute_failures']} sizes={r['size_failures']}" for r in results)+"\n")
    report_rc = run(["pnpm","bench:report"],paths["B"],"benchmark-report.log")
    if report_rc==0:
        (ev/"BENCHMARKS.md").write_bytes((paths["B"]/"docs/BENCHMARKS.md").read_bytes())
    (ev/"status.tsv").write_text(f"bench\t{0 if passed else 1}\nbenchmark-report\t{report_rc}\n")
    print(f"Environment qualification: {'PASS' if environment else 'BLOCKED'}; candidate: {'PASS' if candidate else 'FAIL'}")
    if not passed or report_rc != 0:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
