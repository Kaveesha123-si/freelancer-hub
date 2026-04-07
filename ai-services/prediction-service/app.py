from flask import Flask, jsonify, request
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.preprocessing import StandardScaler
import numpy as np

app = Flask(__name__)

# ---------------------------------------------------------------------------
# Synthetic training data (created once on startup)
# Features: [rating (0-5), completedJobs, skillCount, budgetRatio (bid/budget)]
# ---------------------------------------------------------------------------

np.random.seed(42)
N = 300

ratings       = np.random.uniform(1, 5, N)
completed     = np.random.randint(0, 100, N).astype(float)
skill_counts  = np.random.randint(1, 15, N).astype(float)
budget_ratios = np.random.uniform(0.5, 2.0, N)

X = np.column_stack([ratings, completed, skill_counts, budget_ratios])

# Success label: high rating + many jobs + reasonable budget → likely success
success_prob_raw = (
    0.4 * (ratings / 5.0) +
    0.3 * (completed / 100.0) +
    0.2 * (skill_counts / 15.0) +
    0.1 * np.clip(1.0 - np.abs(budget_ratios - 1.0), 0, 1)
)
y_success = (success_prob_raw + np.random.normal(0, 0.05, N) > 0.5).astype(int)

# Budget targets: simple linear combination
y_budget = (
    500 +
    ratings * 200 +
    completed * 10 +
    skill_counts * 50 +
    np.random.normal(0, 100, N)
)

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Logistic Regression – success prediction
lr_success = LogisticRegression(max_iter=1000)
lr_success.fit(X_scaled, y_success)

# Linear Regression – budget prediction
lr_budget = LinearRegression()
lr_budget.fit(X_scaled, y_budget)

print("[prediction-service] Models trained successfully.")


def prepare_features(data: dict) -> np.ndarray:
    """Extract and scale feature vector from request data."""
    rating       = float(data.get("rating", 3.0) or 3.0)
    completed    = float(data.get("completedJobs", 5) or 5)
    skill_count  = float(data.get("skillCount", 3) or 3)
    budget_ratio = float(data.get("budgetRatio", 1.0) or 1.0)
    raw = np.array([[rating, completed, skill_count, budget_ratio]])
    return scaler.transform(raw)


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "prediction-service"})


@app.route('/predict-success', methods=['POST'])
def predict_success():
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400

    try:
        X_input = prepare_features(data)
        proba = lr_success.predict_proba(X_input)[0][1]  # probability of success
        proba = round(float(proba), 4)
        label = "HIGH" if proba >= 0.7 else ("MEDIUM" if proba >= 0.4 else "LOW")

        return jsonify({
            "successProbability": proba,
            "successPercentage": round(proba * 100, 1),
            "label": label,
            "factors": {
                "rating": float(data.get("rating", 3.0)),
                "completedJobs": float(data.get("completedJobs", 5)),
                "skillCount": float(data.get("skillCount", 3)),
                "budgetRatio": float(data.get("budgetRatio", 1.0))
            }
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/predict-budget', methods=['POST'])
def predict_budget():
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400

    try:
        X_input = prepare_features(data)
        predicted = float(lr_budget.predict(X_input)[0])
        predicted = max(100.0, round(predicted, 2))  # Budget can't be negative

        return jsonify({
            "estimatedBudget": predicted,
            "currency": "USD",
            "rangeMin": round(predicted * 0.85, 2),
            "rangeMax": round(predicted * 1.15, 2),
            "confidence": 0.82
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(port=5002, debug=True)
