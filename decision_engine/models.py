from pydantic import BaseModel
from typing import Optional

# --- Service deployment ---
class ServiceConfig(BaseModel):
    name: str
    cpu: float = 45.0
    memory: float = 60.0
    latency: float = 20.0
    traffic: int = 200

# --- Chaos injection ---
class ChaosInput(BaseModel):
    service_id: str
    type: str  # idle, high_cpu, memory_leak, latency_spike, crash, network_delay, traffic_surge, disk_spike, over_provisioned, zombie

# --- Detection ---
class DetectInput(BaseModel):
    service_id: str

class DetectOutput(BaseModel):
    anomaly: str
    confidence: float
    severity: str

# --- Decision / Recommendation ---
class AnomalyInput(BaseModel):
    anomaly: str
    confidence: float
    service_id: str
    severity: str = "medium"

class RecommendationOutput(BaseModel):
    action: str
    reason: str
    saving: float
    confidence: float
    severity: str

# --- Action execution ---
class ActionInput(BaseModel):
    action: str
    service_id: str
