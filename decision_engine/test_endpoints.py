from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_recommend_idle():
    response = client.post("/recommend", json={
        "anomaly": "idle",
        "confidence": 0.95,
        "resource_id": "i-12345"
    })
    assert response.status_code == 200
    data = response.json()
    print("Recommendation (idle):", data)
    assert data["recommendation"] == "stop_instance"
    assert data["saving"] == 10.0

def test_recommend_overuse():
    response = client.post("/recommend", json={
        "anomaly": "overuse",
        "confidence": 0.8,
        "resource_id": "i-12345"
    })
    assert response.status_code == 200
    data = response.json()
    print("Recommendation (overuse):", data)
    assert data["recommendation"] == "scale_down"
    assert data["saving"] == 5.0

def test_simulate():
    response = client.post("/simulate", json={
        "anomaly": "idle",
        "confidence": 0.95,
        "resource_id": "i-12345"
    })
    assert response.status_code == 200
    data = response.json()
    print("Simulate (idle):", data)
    assert data["saving"] == 10.0
    assert data["current_cost"] == 10.0

def test_ml_score():
    # Idle CPU
    res1 = client.get("/ml/score-cpu?cpu_pct=2.0")
    print("ML Score (2% CPU):", res1.json())
    
    # Normal CPU
    res2 = client.get("/ml/score-cpu?cpu_pct=45.0")
    print("ML Score (45% CPU):", res2.json())

    # High CPU
    res3 = client.get("/ml/score-cpu?cpu_pct=98.0")
    print("ML Score (98% CPU):", res3.json())

def test_optimize():
    response = client.post("/optimize", json={
        "anomaly": "idle",
        "confidence": 0.9,
        "resource_id": "i-999"
    })
    assert response.status_code == 200
    data = response.json()
    print("Optimize Response:", data)
    assert data["status"] == "success"
    assert data["savings_realized"] == 10.0
    print("History:", data["learning_history"])
    assert data["learning_history"][0]["anomaly"] == "idle"

if __name__ == "__main__":
    test_recommend_idle()
    test_recommend_overuse()
    test_simulate()
    test_ml_score()
    test_optimize()
    print("All tests passed!")
