# 🦊 FixFox — The Autonomous Infrastructural OS

**FixFox** is an intelligent cloud optimization and self-healing platform designed to monitor, detect, and autonomously resolve infrastructure failures in modern microservice architectures. By combining **Machine Learning anomaly detection** with an **Autonomous Decision Engine**, FixFox ensures 99.99% availability while maximizing cost efficiency.

---

## 🚀 Key Features

### 1. **Autonomous Self-Healing**
Automated resolution of complex infrastructure failures including:
- **CPU Overload**: Horizontally scaling replicas via HPA injection.
- **Memory Exhaustion**: Reclaiming leaked heap segments through automated process recycling.
- **Service Crashes**: Cold-starting fresh node instances to restore availability.

### 2. **ML-Powered Anomaly Detection**
Uses a **Scikit-Learn Isolation Forest** model to detect multi-variate deviations in real-time telemetry (CPU, Memory, Latency, Traffic) with high precision and low false-positive rates.

### 3. **Resilience & Chaos Engineering**
Built-in injection of 10 unique failure vectors (Network loss, Traffic floods, DB connection locks, Storage depletion) to validate system resilience.

### 4. **Cost-Aware Optimization**
Automatically identifies and hibernates idle resources, saving up to **₹100/hr** per instance. The platform maintains a live "Savings Ledger" in the executive dashboard.

### 5. **Interactive Executive Dashboard**
Real-time infrastructure visualization with:
- **Live Telemetry Graphs**: Multi-variate monitoring of all microservices.
- **AI Memory Log**: Persistent audit trail of all autonomous optimization decisions.
- **Infrastructure PDF Reporting**: One-click generation of health and cost-saving audits.

---

## 🧠 Machine Learning Architecture

### **Isolation Forest Anomaly Detection**
- **Model Type**: Unsupervised Outlier Detection.
- **Backend**: Scikit-Learn `IsolationForest`.
- **Logic**: The model isolates observations by randomly selecting a feature and then randomly selecting a split value between the maximum and minimum values of the selected feature.
- **Dataset**: Dynamically trained on **50,000 baseline telemetry samples** using `float32` precision for 50% memory efficiency.
- **Confidence Scoring**: Maps the model's decision function score (outlierness) to a 0–1 confidence interval.

### **Hybrid Decision Engine**
- **Policy Matching**: A deterministic policy-matching layer that maps high-confidence anomalies to optimal resolution "actions" (e.g., `traffic_flood` → `activate_waf_shield`).
- **AIMemory**: A persistent experiential memory system that logs every optimization action for auditability and future behavioral refinement.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14, Framer Motion, Tailwind CSS, Lucide React |
| **Backend** | FastAPI (Python), Uvicorn, Prometheus Client |
| **ML & Data** | Scikit-Learn, NumPy, Joblib |
| **Reporting** | FPDF2, Matplotlib |

---

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.9+
- Node.js 18+

### 1. Backend Setup (`decision_engine`)
```bash
cd decision_engine
# Create and activate venv
python -m venv venv
source venv/bin/activate
# Install dependencies
pip install -r requirements.txt
# Run the server
uvicorn main:app --port 8002 --reload
```

### 2. Frontend Setup (`front fox/antigravity`)
```bash
cd "front fox/antigravity"
# Install dependencies
npm install
# Run the development server
npm run dev
```

The portal will be available at `http://localhost:4000`, communicating with the Anomaly Engine on port `8002`.

---

## 📄 License
FixFox is licensed under the MIT License. See `LICENSE` for details.
