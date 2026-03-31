from fastapi import FastAPI, HTTPException
from fastapi.responses import PlainTextResponse, Response
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from prometheus_client import generate_latest, CONTENT_TYPE_LATEST

from models import (
    ServiceConfig, ChaosInput, DetectInput, DetectOutput,
    AnomalyInput, RecommendationOutput, ActionInput
)
from microservices import CloudPlatform, REGISTRY, CHAOS_TYPES
from ml_component import CPUAnomalyDetector
from decision_engine import DecisionEngine, SEVERITY_MAP
from report_generator import generate_report

app = FastAPI(title="FIXFOX — Intelligent Cloud Optimization")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)

platform = CloudPlatform()
detector = CPUAnomalyDetector()
engine = DecisionEngine()

# ═══════════════════════════════════════════
# DEPLOY / INIT
# ═══════════════════════════════════════════

@app.post("/deploy-system")
def deploy_system():
    """First-time deploy — creates services in broken states."""
    if platform.deployed:
        return {"message": "System already deployed.", "deployed": True}
    platform.deploy_initial_services()
    return {"message": "System deployed. Infrastructure scan complete.", "deployed": True}

@app.get("/is-deployed")
def is_deployed():
    return {"deployed": platform.deployed}

# ═══════════════════════════════════════════
# CLOUD PLATFORM APIs
# ═══════════════════════════════════════════

@app.post("/deploy-service")
def deploy_service(cfg: ServiceConfig):
    sid = platform.deploy_service(cfg.name, cfg.cpu, cfg.memory, cfg.latency, cfg.traffic)
    return {"service_id": sid, "message": f"Service '{cfg.name}' deployed as {sid}."}

@app.get("/services")
def get_services():
    return platform.get_all()

@app.get("/metrics", response_class=PlainTextResponse)
def prometheus_metrics():
    platform.add_noise()
    return PlainTextResponse(generate_latest(REGISTRY), media_type=CONTENT_TYPE_LATEST)

@app.get("/events")
def get_events():
    return platform.events

@app.get("/chaos-types")
def chaos_types():
    return CHAOS_TYPES

# ═══════════════════════════════════════════
# CHAOS ENGINE
# ═══════════════════════════════════════════

@app.post("/inject-chaos")
def inject_chaos(payload: ChaosInput):
    if payload.type not in CHAOS_TYPES:
        raise HTTPException(400, f"Unknown chaos type. Use one of: {CHAOS_TYPES}")
    ok = platform.inject_chaos(payload.service_id, payload.type)
    if not ok:
        raise HTTPException(404, "Service not found")
    return {"message": f"Chaos '{payload.type}' injected into {payload.service_id}"}

# ═══════════════════════════════════════════
# DETECTION LAYER (ML + Rules)
# ═══════════════════════════════════════════

@app.post("/detect")
def detect(data: DetectInput):
    if data.service_id not in platform.services:
        raise HTTPException(404, "Service not found")

    s = platform.services[data.service_id]
    cpu, latency, mem, traffic, status = s["cpu"], s["latency"], s["memory"], s["traffic"], s["status"]

    # Rule-based detection (Precise matching for the 10 chaos vectors)
    # Re-ordered to check high-threshold specific anomalies first
    if status in ("crashed",):
        anomaly = "service_dead"
    elif latency > 3500:
        anomaly = "db_lock"
    elif latency > 2000:
        anomaly = "spike_latency"
    elif latency > 1000:
        anomaly = "api_error"
    elif cpu > 92:
        anomaly = "cpu_overload"
    elif mem > 90:
        anomaly = "mem_exhausted"
    elif traffic > 4000:
        anomaly = "traffic_flood"
    elif latency > 500:
        anomaly = "network_loss"
    elif s.get("disk", 30.0) > 90:
        anomaly = "storage_full"
    elif status == "stopped":
        anomaly = "idle_drain"
    elif cpu < 5 and traffic < 10 and status == "running":
        anomaly = "idle_drain"
    elif cpu < 4 and status == "running":
        anomaly = "idle_drain"
    else:
        anomaly = "none"

    # ML confidence
    confidence = detector.score(cpu) if anomaly != "none" else 0.0
    if anomaly == "crashed":
        confidence = 1.0
    elif anomaly == "idle" and status == "stopped":
        confidence = 0.95
    elif anomaly in ("latency_spike", "high_cpu", "memory_leak"):
        confidence = max(confidence, 0.92)

    severity = SEVERITY_MAP.get(anomaly, "none")

    return {"anomaly": anomaly, "confidence": round(confidence, 3), "severity": severity}

# ═══════════════════════════════════════════
# DECISION + OPTIMIZATION
# ═══════════════════════════════════════════

@app.post("/recommend")
def recommend(data: AnomalyInput):
    return engine.recommend(data.anomaly, data.confidence, data.service_id)

@app.post("/execute-action")
def execute_action(data: ActionInput):
    ok, saving = platform.heal(data.service_id, data.action)
    if not ok:
        raise HTTPException(404, "Service not found")
    return {"message": f"Action '{data.action}' applied to {data.service_id}. Saved ₹{saving:.0f}/hr", "saving": saving}

@app.post("/optimize")
def optimize(data: AnomalyInput):
    if data.anomaly == "none":
        return {"message": "System healthy. No action needed.", "saving": 0}
    rec = engine.recommend(data.anomaly, data.confidence, data.service_id)
    action = rec["action"]
    ok, saving = platform.heal(data.service_id, action)
    engine.learner.log(data.anomaly, action, saving, data.service_id)
    return {
        "message": f"Optimized {data.service_id}: {data.anomaly} → {action}",
        "action": action, "reason": rec["reason"], "saving": saving
    }

# ═══════════════════════════════════════════
# FULL AUTONOMOUS PIPELINE
# ═══════════════════════════════════════════

@app.post("/auto-heal")
def auto_heal():
    platform.add_noise()
    trace = []
    for sid, s in list(platform.services.items()):
        det = detect(DetectInput(service_id=sid))
        if det["anomaly"] == "none":
            trace.append({"service_id": sid, "name": s["name"], "status": "healthy"})
            continue
        rec = engine.recommend(det["anomaly"], det["confidence"], sid)
        ok, saving = platform.heal(sid, rec["action"])
        engine.learner.log(det["anomaly"], rec["action"], saving, sid)
        trace.append({
            "service_id": sid, "name": s["name"], "status": "healed",
            "anomaly": det["anomaly"], "action": rec["action"],
            "reason": rec["reason"], "saving": saving
        })

    healed = sum(1 for t in trace if t["status"] == "healed")
    savings = sum(t.get("saving", 0) for t in trace if t["status"] == "healed")
    return {
        "summary": f"Healed {healed} service(s). Saved ₹{savings:.0f}/hr.",
        "healed": healed, "savings": savings,
        "memory_size": len(engine.learner.history),
        "trace": trace
    }

# ═══════════════════════════════════════════
# REPORT GENERATION
# ═══════════════════════════════════════════

@app.get("/generate-report")
def download_report():
    pdf_bytes = generate_report(platform, engine)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=FIXFOX_Report.pdf"}
    )

from pydantic import BaseModel
class ChatInput(BaseModel):
    message: str

@app.post("/chat")
def chat_with_bot(payload: ChatInput):
    msg = payload.message.lower()
    svcs = platform.services
    alerts = sum(1 for s in svcs.values() if s["status"] != "running")
    running = sum(1 for s in svcs.values() if s["status"] == "running")
    
    if "save" in msg or "cost" in msg or "money" in msg:
        return {"reply": f"So far, FIXFOX autonomous optimizations have saved ₹{platform.total_savings:.0f}/hr."}
    if "status" in msg or "health" in msg or "down" in msg:
        if alerts > 0:
            return {"reply": f"Warning! I am tracking {alerts} distressed service(s). Trigger Autonomous Auto-Heal!"}
        return {"reply": f"All {running} microservices are optimal. I am actively monitoring live telemetry."}
    if "anomal" in msg or "how" in msg or "detect" in msg:
        return {"reply": "I use an ML Isolation Forest hooked into the telemetry feeds to detect multi-variate deviations like CPU or Memory leaks."}
    if "heal" in msg or "history" in msg or "remember" in msg:
        return {"reply": f"I maintain an experiential memory of {len(engine.learner.history)} past optimizations, ensuring I don't repeat failed mitigations."}
    
    return {"reply": f"Hi! I'm the FIXFOX Anomaly Engine. I monitor your {running + alerts} services and autonomously heal failures to save costs."}

@app.get("/history")
def get_history():
    return list(reversed(engine.learner.history))

# ═══════════════════════════════════════════
# STATS SUMMARY
# ═══════════════════════════════════════════

@app.get("/stats")
def stats():
    svcs = platform.services
    total_cost = sum(s["cost_per_hour"] for s in svcs.values())
    running = sum(1 for s in svcs.values() if s["status"] == "running")
    alerts = sum(1 for s in svcs.values() if s["status"] != "running")
    return {
        "total_services": len(svcs),
        "running": running,
        "alerts": alerts,
        "total_cost_per_hour": total_cost,
        "total_savings": platform.total_savings,
        "memory_size": len(engine.learner.history),
        "deployed": platform.deployed
    }

# Serve frontend
app.mount("/", StaticFiles(directory="static", html=True), name="static")
