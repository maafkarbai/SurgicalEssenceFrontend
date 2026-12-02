"""Create and verify an offline recovery archive; never prints file contents."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import zipfile

parser = argparse.ArgumentParser()
parser.add_argument("source")
parser.add_argument("destination")
args = parser.parse_args()
source = Path(args.source).resolve(strict=True)
destination = Path(args.destination).resolve()
if source == destination or source in destination.parents:
    raise SystemExit("Archive must be outside the source directory")
destination.parent.mkdir(parents=True, exist_ok=True)
excluded = {"node_modules", ".next", ".turbo", "__pycache__"}
manifest = []
with zipfile.ZipFile(destination, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=3) as archive:
    for parent, directories, files in os.walk(source, followlinks=False):
        directories[:] = sorted(d for d in directories if d not in excluded)
        for filename in sorted(files):
            path = Path(parent) / filename
            if path.is_symlink():
                raise SystemExit(f"Refusing unpreserved symlink: {path}")
            relative = path.relative_to(source).as_posix()
            digest = hashlib.sha256()
            with path.open("rb") as stream, archive.open(relative, "w", force_zip64=True) as target:
                for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                    digest.update(chunk)
                    target.write(chunk)
            manifest.append({"path": relative, "bytes": path.stat().st_size, "sha256": digest.hexdigest()})
    archive.writestr("RECOVERY_MANIFEST.json", json.dumps({"source": str(source), "excluded_directories": sorted(excluded), "files": manifest}, indent=2))
with zipfile.ZipFile(destination) as archive:
    for record in manifest:
        digest = hashlib.sha256()
        with archive.open(record["path"]) as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                digest.update(chunk)
        if digest.hexdigest() != record["sha256"]:
            raise SystemExit("Archive verification failed")
print(json.dumps({"archive": str(destination), "verified_files": len(manifest), "bytes": destination.stat().st_size}))
