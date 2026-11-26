"""
JanjiCare — pemantau kesehatan (AWS Lambda, Python 3.12, tanpa library tambahan).

Dijalankan EventBridge setiap 5 menit. Memeriksa tiga hal dari internet,
seperti yang dialami pengguna:
  1. Website     : GET /                        (Nginx menyajikan React)
  2. API         : GET /api/health              (Express backend)
  3. Antrean     : GET /api/v1/queue/display    (backend -> Queue Service EC2 -> RDS)
Hasilnya dikirim ke CloudWatch (namespace "JanjiCare/HealthCheck"):
  Up (1 = sehat, 0 = gagal) dan LatencyMs, per pemeriksaan + gabungan "Semua".
Alarm CloudWatch pada Up{Check=Semua} < 1 lalu mengirim email lewat SNS.

Environment variable:
  BASE_URL  contoh: http://ec2-3-219-104-72.compute-1.amazonaws.com
"""
import json
import os
import time
import urllib.error
import urllib.request

import boto3

BASE_URL = os.environ["BASE_URL"].rstrip("/")
NAMESPACE = "JanjiCare/HealthCheck"
CHECKS = [
    ("Website", "/", lambda body: "<div id=\"root\"" in body or "<html" in body.lower()),
    ("API", "/api/health", lambda body: json.loads(body).get("success") is True),
    ("Antrean", "/api/v1/queue/display", lambda body: json.loads(body).get("success") is True),
]

cloudwatch = boto3.client("cloudwatch")


def check(name, path, is_ok):
    started = time.monotonic()
    try:
        req = urllib.request.Request(BASE_URL + path, headers={"User-Agent": "janjicare-healthcheck"})
        with urllib.request.urlopen(req, timeout=8) as resp:
            body = resp.read(200_000).decode("utf-8", "replace")
            ok = resp.status == 200 and is_ok(body)
            detail = f"HTTP {resp.status}"
    except urllib.error.HTTPError as e:
        ok, detail = False, f"HTTP {e.code}"
    except Exception as e:  # timeout, DNS, koneksi ditolak, JSON rusak
        ok, detail = False, type(e).__name__ + ": " + str(e)[:120]
    latency = round((time.monotonic() - started) * 1000)
    return {"check": name, "ok": ok, "latency_ms": latency, "detail": detail}


def lambda_handler(event, context):
    results = [check(*c) for c in CHECKS]
    all_ok = all(r["ok"] for r in results)

    metrics = []
    for r in results:
        dims = [{"Name": "Check", "Value": r["check"]}]
        metrics.append({"MetricName": "Up", "Dimensions": dims, "Value": 1 if r["ok"] else 0, "Unit": "Count"})
        metrics.append({"MetricName": "LatencyMs", "Dimensions": dims, "Value": r["latency_ms"], "Unit": "Milliseconds"})
    metrics.append({"MetricName": "Up", "Dimensions": [{"Name": "Check", "Value": "Semua"}],
                    "Value": 1 if all_ok else 0, "Unit": "Count"})
    cloudwatch.put_metric_data(Namespace=NAMESPACE, MetricData=metrics)

    summary = {"semua_sehat": all_ok, "hasil": results}
    print(json.dumps(summary))  # tercatat di CloudWatch Logs /aws/lambda/<nama-fungsi>
    return summary
