"""
build_stations.py
Joins facility.dat + app_location.dat from the FCC LMS dump and emits
data/stations.json — a minified array of active US TV transmitters.

Run: python build_stations.py
"""

import csv, json, io, zipfile, urllib.request, os, sys, math

LMS_URL = "https://enterpriseefiling.fcc.gov/dataentry/api/download/dbfile/Current_LMS_Dump.zip"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Referer":    "https://enterpriseefiling.fcc.gov/dataentry/public/tv/lmsDatabase.html",
}

NET_MAP = {
    "ABC":"ABC","CBS":"CBS","NBC":"NBC","FOX":"FOX","PBS":"PBS",
    "CW":"CW","MNT":"MyNetworkTV","UNI":"Univision","TEL":"Telemundo",
    "UMS":"UniMás","ION":"ION","IND":"","REL":"","ETH":"",
}

def clean_net(raw):
    if not raw: return ""
    r = raw.strip().upper()
    for k, v in NET_MAP.items():
        if r.startswith(k): return v
    return raw.strip()

def dms_to_dec(deg, mm, ss, direction):
    try:
        d = abs(float(deg or 0)) + float(mm or 0)/60 + float(ss or 0)/3600
        if str(direction).upper() in ("S","W"): d = -d
        return round(d, 5)
    except: return None

def read_dat(zf, name, delimiter="|"):
    with zf.open(name) as f:
        reader = csv.DictReader(
            io.TextIOWrapper(f, encoding="latin-1"),
            delimiter=delimiter
        )
        # Strip the trailing ^ column name if present
        return list(reader)

def main():
    out_dir  = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
    out_path = os.path.join(out_dir, "stations.json")
    os.makedirs(out_dir, exist_ok=True)

    print("Downloading FCC LMS dump…")
    req  = urllib.request.Request(LMS_URL, headers=HEADERS)
    data = urllib.request.urlopen(req, timeout=120).read()
    print(f"Downloaded {len(data)//1024//1024} MB")

    with zipfile.ZipFile(io.BytesIO(data)) as zf:

        # ── 1. Load app_location: app_id → (lat, lng, erp, haat) ──────────
        print("Parsing app_location.dat…")
        locs = {}
        for row in read_dat(zf, "app_location.dat"):
            app_id = (row.get("aloc_aapp_application_id") or "").strip()
            if not app_id: continue
            lat = dms_to_dec(
                row.get("aloc_lat_deg"), row.get("aloc_lat_mm"), row.get("aloc_lat_ss"),
                row.get("aloc_lat_dir") or "N"
            )
            lng = dms_to_dec(
                row.get("aloc_long_deg"), row.get("aloc_long_mm"), row.get("aloc_long_ss"),
                row.get("aloc_long_dir") or "W"
            )
            if not lat or not lng: continue
            # ERP and HAAT live in app_antenna.dat but approximate from ground elev for now
            locs[app_id] = {"lat": lat, "lng": lng}

        print(f"  {len(locs)} locations loaded")

        # ── 2. Load facility: filter active US TV stations ─────────────────
        print("Parsing facility.dat…")
        stations = []
        seen = set()

        for row in read_dat(zf, "facility.dat"):
            active     = (row.get("active_ind") or "").strip().upper()
            status     = (row.get("facility_status") or "").strip().upper()
            service    = (row.get("service_code") or "").strip().upper()
            callsign   = (row.get("callsign") or "").strip()
            channel    = (row.get("channel") or "").strip()
            vch        = (row.get("tv_virtual_channel") or channel or "").strip()
            fid        = (row.get("facility_id") or "").strip()
            net        = clean_net(row.get("network_affiliation") or "")
            app_id     = (row.get("latest_filing_version_id") or "").strip()
            state      = (row.get("community_served_state") or "").strip().upper()

            # Active, licensed, US TV only
            if active != "Y": continue
            if status not in ("LICEN","LIC","LICENSED","UNKNO"): continue
            if service not in ("TV","DTV","LPT","LPTV","CA","CL","DD"): continue
            if not callsign or not channel: continue
            # Skip Canadian/Mexican stations (state codes outside US)
            if len(state) != 2 or state in ("CI","YT","BC","ON","QC","MX"): continue
            if fid in seen: continue
            seen.add(fid)

            loc = locs.get(app_id)
            if not loc: continue

            try:
                rf = int(channel)
            except ValueError:
                continue

            stations.append({
                "id":   fid,
                "call": callsign,
                "net":  net,
                "ch":   vch + ".1" if vch and "." not in vch else vch or channel + ".1",
                "rf":   rf,
                "lat":  loc["lat"],
                "lng":  loc["lng"],
                "erp":  0,    # enriched separately if needed
                "haat": 0,
            })

    stations.sort(key=lambda s: s["call"])
    print(f"Total stations: {len(stations)}")

    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(stations, f, separators=(",", ":"))

    kb = os.path.getsize(out_path) / 1024
    print(f"Written: {out_path}  ({kb:.0f} KB)")

if __name__ == "__main__":
    main()
