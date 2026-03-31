import numpy as np
import os
import joblib
from sklearn.ensemble import IsolationForest

class CPUAnomalyDetector:
    def __init__(self, model_path="cpu_isolation_forest.joblib"):
        self.model_path = model_path
        
        # n_jobs=-1 trains across all CPU cores for maximum efficiency
        self.model = IsolationForest(
            n_estimators=100,
            contamination=0.1, 
            random_state=42,
            n_jobs=-1 
        )
        
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
            print(f"Loaded trained model efficiently from {self.model_path}")
        else:
            print("Training model from scratch...")
            self._train_model()
            joblib.dump(self.model, self.model_path)
            print(f"Model trained and saved to {self.model_path}")

    def _train_model(self):
        # Generate a large dataset (50,000 samples)
        # Using float32 cuts down memory allocation by 50% vs float64
        normal_data = np.random.normal(40, 10, 50000).astype(np.float32).reshape(-1, 1)
        self.model.fit(normal_data)

    def score(self, cpu_percentage: float) -> float:
        """
        Returns a confidence score [0, 1] of how anomalous this CPU percentage is.
        """
        # score_samples returns negative anomaly score. Lower = more abnormal.
        # decision_function < 0 is anomaly
        df_score = self.model.decision_function([[cpu_percentage]])[0]
        # Let's say confidence = max(0, min(1, 0.5 - df_score))
        confidence = max(0.0, min(1.0, 0.5 - df_score))
        return confidence
