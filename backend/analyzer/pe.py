try:
    import pefile
except ImportError:
    pefile = None

def analyze_pe(data: bytes) -> dict:
    if pefile is None:
        return {"error": "pefile not installed"}
    try:
        pe = pefile.PE(data=data, fast_load=True)
    except Exception as e:
        return {"error": str(e)[:120]}

    info = {
        "machine": hex(pe.FILE_HEADER.Machine),
        "sections": [],
        "imports": [],
        "dlls": [],
        "compile_time": int(pe.FILE_HEADER.TimeDateStamp),
    }
    for sec in pe.sections[:20]:
        info["sections"].append({
            "name": sec.Name.decode(errors='ignore').strip('\x00'),
            "virtual_size": int(sec.Misc_VirtualSize),
            "raw_size": int(sec.SizeOfRawData),
            "entropy": round(sec.get_entropy(), 2),
        })
    try:
        pe.parse_data_directories()
        if hasattr(pe, "DIRECTORY_ENTRY_IMPORT"):
            for entry in pe.DIRECTORY_ENTRY_IMPORT[:30]:
                dll = entry.dll.decode(errors='ignore')
                info["dlls"].append(dll)
                for imp in entry.imports[:20]:
                    name = imp.name.decode(errors='ignore') if imp.name else str(imp.ordinal)
                    info["imports"].append({"dll": dll, "name": name})
    except Exception:
        pass
    return info
