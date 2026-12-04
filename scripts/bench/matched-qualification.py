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
    assert not [p for p in diff if not p.startswith("packages/sdk/dist/")], diff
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
