"""Points Sunnycord at its own GitHub repository and update signing key.

    python scripts/setRepo.py <owner/repo> <public-key.pem>

Replaces the repository, the sunnycord.com links (a domain Sunnycord doesn't own) and the public half of the update
signing key everywhere a client, the installer or the install scripts read them. Rerun it if the repo moves or the
key is replaced. The private key never goes in the repository.
"""
import base64, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
repo, pem_path = sys.argv[1], pathlib.Path(sys.argv[2])
assert re.fullmatch(r"[\w.-]+/[\w.-]+", repo), "repo must look like owner/name"

RAW = f"https://raw.githubusercontent.com/{repo}/main"
GH = f"https://github.com/{repo}"
LATEST = f"{GH}/releases/latest"

new_pem = pem_path.read_text().replace("\r\n", "\n").strip()
new_b64 = "".join(new_pem.splitlines()[1:-1])
old_b64 = re.search(r'PublicKeyBase64 = "([^"]+)"', (ROOT / "installer/Core/ReleaseManifest.cs").read_text()).group(1)
assert base64.b64decode(new_b64)[:2] == b"\x30\x59", "expected a P-256 SubjectPublicKeyInfo"


def pem_body(b64: str) -> str:
    return "\n".join(b64[i:i + 64] for i in range(0, len(b64), 64))


SUBS = [
    # Files a client downloads
    ("https://sunnycord.com/version.json", f"{RAW}/version.json"),
    ("https://sunnycord.com/install.sh", f"{RAW}/install.sh"),
    ("https://sunnycord.com/SunnycordFiles.tar.gz", f"{LATEST}/download/SunnycordFiles.tar.gz"),
    ("https://sunnycord.com/${BUNDLE}", f"{LATEST}/download/${{BUNDLE}}"),
    # Pages people open
    ("https://sunnycord.com/download#sunnycord-desktop", LATEST),
    ("https://sunnycord.com/download", LATEST),
    ("https://sunnycord.com/trust", LATEST),
    ("https://sunnycord.com/source", GH),
    ("https://sunnycord.com/code-signing-policy", f"{GH}/blob/main/SECURITY.md"),
    ("https://sunnycord.com/cloud/privacy", "https://vencord.dev/cloud/privacy"),
    # Cloud settings sync goes to Vencord's cloud, which speaks the same API
    ('url: "https://sunnycord.com/"', 'url: "https://api.vencord.dev/"'),
    ('host === "sunnycord.com"', 'host === "api.vencord.dev"'),
    ("https://sunnycord.com/", f"{GH}/"),
    ("https://sunnycord.com", GH),
    ("Could not reach sunnycord.com or GitHub", "Could not reach GitHub"),
    ("sunnycord.com has them in one archive", "the GitHub release has them in one archive"),
]
# Only the old "Sunnycord/Sunnycord" repo name; a plain [\w]+/Sunnycord would also hit paths like browser/Sunnycord.ts
REPO_RE = re.compile(r"\bSunnycord/Sunnycord\b(?!Desktop|\.ts)")
assert REPO_RE.sub("x/y", "github.com/Sunnycord/Sunnycord browser/Sunnycord.ts Sunnycord/SunnycordDesktop") == "github.com/x/y browser/Sunnycord.ts Sunnycord/SunnycordDesktop"

SKIP_DIRS = {"node_modules", "dist", "dist_compressed", "node-v22", ".git", "test", "benchmark"}
SKIP_FILES = {"docs/FILES.md", "scripts/setRepo.py"}
EXTS = {".ts", ".tsx", ".mjs", ".js", ".json", ".cs", ".py", ".sh", ".yml", ".yaml", ".md"}

files = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
changed = []
for rel in files:
    p = ROOT / rel
    if p.suffix not in EXTS or rel in SKIP_FILES or set(pathlib.PurePosixPath(rel).parts) & SKIP_DIRS or not p.exists():
        continue
    text = p.read_bytes().decode("utf-8")
    new = text
    for a, b in SUBS:
        new = new.replace(a, b)
    new = REPO_RE.sub(repo, new)
    new = new.replace(old_b64, new_b64).replace(pem_body(old_b64), pem_body(new_b64))
    if new != text:
        p.write_bytes(new.encode("utf-8"))
        changed.append(rel)

(ROOT / "src/main/updater/updateKey.pem").write_text(new_pem + "\n", newline="\n")
print(f"{len(changed)} files updated:\n  " + "\n  ".join(changed))
