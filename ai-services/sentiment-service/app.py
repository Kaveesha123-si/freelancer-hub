from flask import Flask, jsonify, request
from sklearn.naive_bayes import MultinomialNB
from sklearn.feature_extraction.text import CountVectorizer
import numpy as np

app = Flask(__name__)

# ---------------------------------------------------------------------------
# Training data for Naive Bayes sentiment classifier
# Labels: 0=NEGATIVE, 1=NEUTRAL, 2=POSITIVE
# ---------------------------------------------------------------------------

training_texts = [
    # POSITIVE examples
    "Excellent work, absolutely amazing results and very professional",
    "Great job done on time, highly recommended freelancer",
    "Outstanding quality, exceeded all expectations, will hire again",
    "Very skilled and communicates well, delivered perfect work",
    "Fantastic developer, clean code and fast delivery",
    "Brilliant work, super happy with the result",
    "top notch quality, very reliable and creative",
    "Wonderful experience, the freelancer was responsive and talented",
    "Loved the work, very impressed and satisfied",
    "Perfect delivery, great attention to detail",
    "Best freelancer I have worked with, highly professional",
    "Amazing turnaround time and quality exceeded my expectations",
    "Superb collaboration and the end product looks awesome",
    "Extremely helpful and professional throughout the project",
    "Exceeded expectations with high quality deliverables",
    # NEUTRAL examples
    "Work was okay, met the basic requirements",
    "Decent quality, nothing extraordinary but got the job done",
    "Acceptable results, could have been better in some areas",
    "Average performance, communication was fine",
    "Completed the task, no major issues",
    "Work delivered on time but needed some revisions",
    "Satisfactory outcome, would consider again for small tasks",
    "Met the deadline, quality was standard",
    "Okay experience, some back and forth but resolved",
    "Neither great nor bad, just average work",
    "Job done correctly but not wow",
    "Fine work, nothing special but works",
    "Standard delivery, met the requirements",
    # NEGATIVE examples
    "Terrible experience, poor quality and missed deadline",
    "Very unprofessional and rude, do not recommend",
    "Bad work delivered, had to redo everything myself",
    "Worst freelancer, wasted my money and time",
    "Did not follow instructions, very disappointing",
    "Poor communication and substandard quality",
    "Not satisfied at all, will not hire again ever",
    "Delayed delivery and ignored feedback completely",
    "Horrible results, nothing matched the requirements",
    "Very frustrating experience, quality was unacceptable",
    "Late, unresponsive and delivered trash work",
    "Extremely disappointed, budget wasted on poor output",
    "too bad your work.please upgrade",
    "disappointing results, very poor quality work",
    "it was bad work, very disappointing",
    "not good at all, wasted my time",
    "very bad experience, unprofessional",
    "trash results, do not hire",
    "long time get the project too bad freelancer",
    "not good project, wasted lots of time",
    "delayed and poor quality work",
    "not recommended at all, very bad",
    "nagative feedback, worst freelancer ever",
    "unprofessional behavior and slow delivery"
]

training_labels = (
    [2] * 15 +  # POSITIVE
    [1] * 13 +  # NEUTRAL
    [0] * 24    # NEGATIVE
)

LABEL_MAP = {0: "NEGATIVE", 1: "NEUTRAL", 2: "POSITIVE"}

vectorizer = CountVectorizer(stop_words='english', ngram_range=(1, 2))
X_train = vectorizer.fit_transform(training_texts)

nb_model = MultinomialNB(alpha=1.0)
nb_model.fit(X_train, training_labels)

print("[sentiment-service] Naive Bayes model trained successfully.")


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "sentiment-service"})


@app.route('/api/sentiment/analyze', methods=['POST'])
def analyze_review():
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400

    text = (data.get("text", "") or "").strip()
    if not text:
        return jsonify({"error": "Empty text provided"}), 400

    try:
        X_input = vectorizer.transform([text])
        prediction = nb_model.predict(X_input)[0]
        probabilities = nb_model.predict_proba(X_input)[0]

        label = LABEL_MAP[prediction]
        score = round(float(probabilities[prediction]), 4)

        return jsonify({
            "text": text,
            "label": label,
            "score": score,
            "probabilities": {
                "NEGATIVE": round(float(probabilities[0]), 4),
                "NEUTRAL":  round(float(probabilities[1]), 4),
                "POSITIVE": round(float(probabilities[2]), 4)
            }
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(port=5003, debug=True)
