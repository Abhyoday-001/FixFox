import time
import random
import sys
from decision_engine import DecisionEngine
from ml_component import CPUAnomalyDetector

def train_continuous(duration_minutes=20):
    print(f"--- Starting Continuous Model & Memory Training ({duration_minutes} minutes) ---")
    
    # 1. Warm start ML Detector
    ml_detector = CPUAnomalyDetector()
    print("ML Detector loaded and cached.")
    
    # 2. Spin up Decision Engine
    engine = DecisionEngine()
    print("Decision Memory Engine loaded. Beginning vast action-space exploration...")
    
    anomalies = ["idle", "overuse", "unattached_storage"]
    actions = ["stop_instance", "scale_down", "delete_volume", "no_action", "reboot", "ignore"]
    
    start_time = time.time()
    end_time = start_time + (duration_minutes * 60)
    iterations = 0
    best_savings_tracker = {"idle": 0.0, "overuse": 0.0, "unattached_storage": 0.0}
    
    while time.time() < end_time:
        # Simulate environment state
        anomaly = random.choice(anomalies)
        
        # Exploration: Pick a random action to test
        action = random.choice(actions)
        
        # Determine actual cost savings of this action 
        base_saving = engine.cost_engine.simulate_action_saving(anomaly, action)
        
        # Add slight realistic variance (0 to 5%) to represent differing real-world instances
        variance = random.uniform(0.0, base_saving * 0.05) if base_saving > 0 else 0.0
        actual_saving = base_saving + variance
        
        # Track our findings to see how intelligence grows
        if actual_saving > best_savings_tracker[anomaly]:
            best_savings_tracker[anomaly] = actual_saving
            print(f"[{time.strftime('%H:%M:%S')}] Memory Growth -> Found new best action for '{anomaly}': '{action}' saves ₹{round(actual_saving, 2)}")
        
        # Log to persistent memory
        engine.learning_layer.log_action(anomaly, action, actual_saving)
        iterations += 1
        
        # Throttle so we don't melt the disk with JSON writes (process in ultra-fast batches)
        if iterations % 5000 == 0:
            remaining = int((end_time - time.time()) / 60)
            print(f"[{time.strftime('%H:%M:%S')}] Processed {iterations} simulated scenarios. Estimated {remaining} mins remaining...")
            # We can sleep briefly so system overhead doesn't crash other processes
            time.sleep(0.5)
            
    print(f"--- Training Complete! Modeled {iterations} permutations. Memory optimally grown. ---")
    print(f"Final Optimal Memory Mappings: ")
    for anom in anomalies:
        best = engine.learning_layer.get_best_historical_action(anom)
        print(f" - {anom} -> {best}")

if __name__ == "__main__":
    duration = 20
    if len(sys.argv) > 1:
        duration = float(sys.argv[1])
    train_continuous(duration)
