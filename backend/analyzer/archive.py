import zipfile
import tarfile
import io

def analyze_archive(data: bytes, filename: str) -> dict:
    lower = filename.lower()
    info = {"type": "unknown", "entries": [], "count": 0}

    if lower.endswith((".zip", ".jar", ".apk", ".docx", ".xlsx")):
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as zf:
                info["type"] = "zip"
                names = zf.namelist()[:100]
                info["count"] = len(zf.namelist())
                for name in names:
                    try:
                        zi = zf.getinfo(name)
                        info["entries"].append({
                            "name": name,
                            "size": zi.file_size,
                            "compressed": zi.compress_size,
                            "ratio": round(
                                zi.file_size / max(zi.compress_size, 1), 2
                            ),
                        })
                    except Exception:
                        continue
        except Exception as e:
            info["error"] = str(e)[:120]

    elif lower.endswith((".tar", ".tar.gz", ".tgz", ".tar.bz2")):
        try:
            with tarfile.open(fileobj=io.BytesIO(data), mode="r:*") as tf:
                info["type"] = "tar"
                members = tf.getmembers()[:100]
                info["count"] = len(members)
                for m in members:
                    info["entries"].append({"name": m.name, "size": m.size})
        except Exception as e:
            info["error"] = str(e)[:120]

    return info
