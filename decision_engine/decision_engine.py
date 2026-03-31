from typing import Dict, Any
import json
import os
import time
# ─── ACTION MAP: anomaly → best action (Simplified 10 Types) ───
ACTION_MAP = {
    "spike_latency":    {"action": "restart_service",   "reason": "Latency spike detected — restarting to flush stale connections and reset state."},
    "cpu_overload":     {"action": "scale_service",     "reason": "CPU overloaded — horizontally scaling to distribute load across replicas."},
    "mem_exhausted":    {"action": "restart_service",   "reason": "Memory exhausted — restarting process to reclaim leaked memory and prevent OOM."},
    "service_dead":     {"action": "restart_service",   "reason": "Service dead — cold-starting a fresh instance to restore availability."},
    "network_loss":     {"action": "reroute_traffic",   "reason": "Network loss detected — rerouting traffic through optimized path to reduce latency."},
    "traffic_flood":    {"action": "scale_service",     "reason": "Traffic surge (Flood) — auto-scaling horizontally to handle increased demand."},
    "storage_full":     {"action": "cleanup_storage",   "reason": "Storage full — cleaning temp files and compacting logs to free storage."},
    "idle_drain":       {"action": "stop_service",      "reason": "Idle resource drain — stopping service to save budget with zero utilization."},
    "api_error":        {"action": "restart_service",   "reason": "API 500 Errors — restarting to clear downstream connection pooling errors."},
    "db_lock":          {"action": "clear_cache",        "reason": "DB Connection Lock — clearing application cache and resetting connection pools."},
}

# ─── COST SAVINGS: network_loss = ₹100, others ≥ ₹10 ───
COST_SAVINGS = {
    "spike_latency":    20.0,
    "cpu_overload":     15.0,
    "mem_exhausted":    12.0,
    "service_dead":     25.0,
    "network_loss":     100.0,
    "traffic_flood":    18.0,
    "storage_full":     10.0,
    "idle_drain":       10.0,
    "api_error":        12.0,
    "db_lock":          15.0,
}

SEVERITY_MAP = {
    "service_dead":     "critical",
    "cpu_overload":     "high",
    "mem_exhausted":    "high",
    "traffic_flood":    "high",
    "network_loss":     "medium",
    "spike_latency":    "medium",
    "storage_full":     "medium",
    "db_lock":          "medium",
    "api_error":        "low",
    "idle_drain":       "low",
}

class AIMemory:
    """Simulates the experiential learning DB."""
    def __init__(self):
        self.file_path = "decision_memory.json"
        self.history = self.load()

    def load(self):
        if not os.path.exists(self.file_path):
            return []
        try:
            with open(self.file_path, "r") as f:
                return json.load(f)
        except Exception:
            return []

    def save(self):
        with open(self.file_path, "w") as f:
            json.dump(self.history, f, indent=2)

    def log(self, anomaly, action, saving, service_id):
        entry = {
            "ts": time.time(),
            "service": service_id,
            "anomaly": anomaly,
            "action": action,
            "saving": saving
        }
        self.history.append(entry)
        self.save()

class DecisionEngine:
    def __init__(self):
        self.learner = AIMemory()
        self.action_history = {} # tracks used actions per service + anomaly
        # ONE-TO-ONE ACTION MAPPING (Optimal Resolutions)
        self.action_space = {
            "spike_latency": "reroute_traffic",
            "cpu_overload": "horizontal_scale",
            "mem_exhausted": "flush_heap_memory",
            "service_dead": "cold_reboot",
            "network_loss": "switch_region",
            "traffic_flood": "activate_waf_shield",
            "storage_full": "purge_temp_logs",
            "idle_drain": "stop_idle_instance",
            "api_error": "reset_api_gateway",
            "db_lock": "release_table_locks"
        }

    def recommend(self, anomaly, confidence, service_id):
        if anomaly == "none":
            return {
                "action": "no_action",
                "reason": "No anomalies detected.",
                "saving": 0,
                "confidence": confidence,
                "severity": "none"
            }

        severity = SEVERITY_MAP.get(anomaly, "medium")
        base_saving = COST_SAVINGS.get(anomaly, 10.0)

        # Get the definitive optimal action for this failure mode
        action = self.action_space.get(anomaly, "cold_reboot")

        # Dynamic Reason Generator (Professional Descriptions)
        reasons = {
            "reroute_traffic": "Shifted ALB traffic weighting away from latency-heavy zone.",
            "horizontal_scale": "Injected additional vCPUs via HPA to handle active load.",
            "flush_heap_memory": "Triggered immediate garbage collection to reclaim leaked heap segments.",
            "cold_reboot": "Cold-starting a fresh node instance to restore total availability.",
            "switch_region": "Failover to alternate cloud region to bypass local network outage.",
            "activate_waf_shield": "Enabling CloudFront WAF layer to block bot/flood patterns.",
            "purge_temp_logs": "Purged stagnant system log directories to free up I/O capacity.",
            "stop_idle_instance": "Hibernating zero-utilization instances to save costs.",
            "reset_api_gateway": "Hard-resetting the API Gateway routes to flush stuck sessions.",
            "release_table_locks": "Identified and released blocking table row locks in the DB."
        }

        reason_txt = reasons.get(action, "Autonomous self-healing executed.")
        final_reason = f"Decision Engine matched optimal policy for {anomaly.upper()}. Executing [{action.upper()}]: {reason_txt}"

        return {
            "action": action,
            "reason": final_reason,
            "saving": base_saving,
            "confidence": min(1.0, confidence),
            "severity": severity
        }
