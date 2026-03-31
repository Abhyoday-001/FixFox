import random
import time
from prometheus_client import Gauge, CollectorRegistry

REGISTRY = CollectorRegistry()

cpu_gauge = Gauge('service_cpu', 'CPU usage %', ['service_id'], registry=REGISTRY)
latency_gauge = Gauge('service_latency', 'Latency (ms)', ['service_id'], registry=REGISTRY)
memory_gauge = Gauge('service_memory', 'Memory usage %', ['service_id'], registry=REGISTRY)
traffic_gauge = Gauge('service_traffic', 'Requests/min', ['service_id'], registry=REGISTRY)
status_gauge = Gauge('service_status', '1=running 0=down', ['service_id'], registry=REGISTRY)

CHAOS_TYPES = [
    "spike_latency", "cpu_overload", "mem_exhausted", "service_dead", "network_loss",
    "traffic_flood", "storage_full", "idle_drain", "api_error", "db_lock"
]

class CloudPlatform:
    """Simulates an AWS ECS / Kubernetes-like cloud platform."""

    def __init__(self):
        self.services = {}
        self.metrics_history = {}
        self.events = []
        self.total_savings = 0.0
        self.deployed = False  # Start un-deployed

    def deploy_initial_services(self):
        """Called when user clicks 'Deploy' — services start in broken states for demo."""
        defaults = [
            {"name": "payment-service", "cpu": 0, "memory": 0, "latency": 0, "traffic": 0, "status": "stopped"},
            {"name": "auth-service",    "cpu": 0, "memory": 0, "latency": 0, "traffic": 0, "status": "crashed"},
            {"name": "order-service",   "cpu": 0, "memory": 0, "latency": 0, "traffic": 0, "status": "stopped"},
        ]
        for d in defaults:
            sid = f"svc-{len(self.services) + 1}"
            self.services[sid] = {
                "service_id": sid,
                "name": d["name"],
                "status": d["status"],
                "cpu": float(d["cpu"]),
                "memory": float(d["memory"]),
                "latency": float(d["latency"]),
                "traffic": int(d["traffic"]),
                "disk": 30.0,
                "cost_per_hour": 10.0 if d["status"] != "stopped" else 0.0,
                "chaos_applied": None
            }
            self.metrics_history[sid] = []
            self._snapshot(sid)
            self._sync(sid)
        self.deployed = True
        self._log("System deployed. Scanning infrastructure...")
        self._log("payment-service: STOPPED")
        self._log("auth-service: CRASHED")
        self._log("order-service: STOPPED")

    def deploy_service(self, name, cpu=45, memory=60, latency=20, traffic=200):
        sid = f"svc-{len(self.services) + 1}"
        self.services[sid] = {
            "service_id": sid,
            "name": name,
            "status": "running",
            "cpu": float(cpu),
            "memory": float(memory),
            "latency": float(latency),
            "traffic": int(traffic),
            "disk": 30.0,
            "cost_per_hour": 10.0,
            "chaos_applied": None
        }
        self.metrics_history[sid] = []
        self._snapshot(sid)
        self._sync(sid)
        self._log(f"Deployed {name} as {sid}")
        return sid

    def _snapshot(self, sid):
        s = self.services[sid]
        self.metrics_history[sid].append({
            "ts": time.time(),
            "cpu": s["cpu"], "latency": s["latency"], "memory": s["memory"],
            "traffic": s["traffic"], "cost": s["cost_per_hour"], "status": s["status"]
        })
        if len(self.metrics_history[sid]) > 60:
            self.metrics_history[sid] = self.metrics_history[sid][-60:]

    def _sync(self, sid):
        s = self.services[sid]
        cpu_gauge.labels(service_id=sid).set(s["cpu"])
        latency_gauge.labels(service_id=sid).set(s["latency"])
        memory_gauge.labels(service_id=sid).set(s["memory"])
        traffic_gauge.labels(service_id=sid).set(s["traffic"])
        status_gauge.labels(service_id=sid).set(1.0 if s["status"] == "running" else 0.0)

    def _log(self, msg):
        self.events.append({"ts": time.time(), "msg": msg})
        if len(self.events) > 100:
            self.events = self.events[-100:]

    def add_noise(self):
        for sid, s in self.services.items():
            if s["status"] == "running" and s["chaos_applied"] is None:
                s["cpu"] = max(5, min(95, s["cpu"] + random.uniform(-2, 2)))
                s["latency"] = max(5, s["latency"] + random.uniform(-3, 3))
                s["memory"] = max(10, min(95, s["memory"] + random.uniform(-1, 1)))
                s["traffic"] = max(10, int(s["traffic"] + random.randint(-10, 10)))
            self._sync(sid)
            self._snapshot(sid)

    def get_all(self):
        if self.deployed:
            self.add_noise()
        return self.services

    # ─── CHAOS INJECTION (10 types) ───

    def inject_chaos(self, sid, chaos_type):
        if sid not in self.services:
            return False
        s = self.services[sid]
        s["chaos_applied"] = chaos_type

        if chaos_type == "spike_latency":
            s["status"] = "running"; s["latency"] = 2500.0
        elif chaos_type == "cpu_overload":
            s["status"] = "running"; s["cpu"] = 96.0; s["cost_per_hour"] = 15.0
        elif chaos_type == "mem_exhausted":
            s["status"] = "running"; s["memory"] = 94.0; s["cpu"] = 70.0; s["cost_per_hour"] = 13.0
        elif chaos_type == "service_dead":
            s["status"] = "crashed"; s["cpu"] = 0; s["latency"] = 0; s["memory"] = 0; s["traffic"] = 0
        elif chaos_type == "network_loss":
            s["status"] = "running"; s["latency"] = 800.0; s["cost_per_hour"] = 15.0
        elif chaos_type == "traffic_flood":
            s["status"] = "running"; s["traffic"] = 5000; s["cpu"] = 88.0; s["cost_per_hour"] = 15.0
        elif chaos_type == "storage_full":
            s["status"] = "running"; s["disk"] = 96.0; s["cost_per_hour"] = 12.0
        elif chaos_type == "idle_drain":
            s["status"] = "running"; s["cpu"] = 2.0; s["traffic"] = 5; s["cost_per_hour"] = 10.0
        elif chaos_type == "api_error":
            s["status"] = "running"; s["latency"] = 1200.0; s["traffic"] = 100
        elif chaos_type == "db_lock":
            s["status"] = "running"; s["latency"] = 4000.0; s["cpu"] = 10.0

        self._sync(sid)
        self._snapshot(sid)
        self._log(f"Chaos '{chaos_type}' injected into {s['name']} ({sid})")
        return True

    # ─── HEALING / ACTIONS — always restores to RUNNING ───

    def heal(self, sid, action):
        if sid not in self.services:
            return False, 0.0
        s = self.services[sid]

        from decision_engine import COST_SAVINGS
        anomaly = s.get("chaos_applied") or "crashed"
        saving = COST_SAVINGS.get(anomaly, 10.0)

        # ALL actions restore to healthy running state
        s["status"] = "running"
        s["cpu"] = 45.0 + random.uniform(-5, 5)
        s["latency"] = 20.0 + random.uniform(-5, 5)
        s["memory"] = 55.0 + random.uniform(-5, 5)
        s["traffic"] = 250 + random.randint(-20, 20)
        s["cost_per_hour"] = 10.0
        s["disk"] = 30.0
        s["chaos_applied"] = None

        self.total_savings += saving
        self._sync(sid)
        self._snapshot(sid)
        self._log(f"Action '{action}' executed on {s['name']} ({sid}). Saved ₹{saving:.0f}/hr. Status: RUNNING ✓")
        return True, saving
