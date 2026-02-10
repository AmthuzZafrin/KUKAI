import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"

from flask import Flask, jsonify, request

from flask_cors import CORS
import cv2
import mediapipe as mp
import numpy as np
import joblib
import pandas as pd

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

model = joblib.load(os.path.join(BASE_DIR, "isl_rf_model.pkl"))
label_encoder = joblib.load(os.path.join(BASE_DIR, "label_encoder.pkl"))

mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.7
)



@app.route("/")
def home():
    return {"status": "KUKAI backend running"}

@app.route("/predict", methods=["POST"])
def predict():
    # 1️⃣ Check image exists
    if "image" not in request.files:
        return jsonify({"word": "-", "confidence": 0.0, "error": "No image sent"}), 400

    # 2️⃣ Read image bytes
    file = request.files["image"]
    img_bytes = np.frombuffer(file.read(), np.uint8)
    frame = cv2.imdecode(img_bytes, cv2.IMREAD_COLOR)
    if frame is None:
        return jsonify({"word": "-", "confidence": 0.0, "error": "Cannot decode image"}), 400

    # 3️⃣ Run MediaPipe to get landmarks
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = hands.process(frame_rgb)

    if not result.multi_hand_landmarks:
        return jsonify({"word": "-", "confidence": 0.0})

    landmarks = result.multi_hand_landmarks[0]

    # 4️⃣ Extract features
    features = []
    for lm in landmarks.landmark:
        features.extend([lm.x, lm.y, lm.z])

    feature_names = []
    for i in range(21):
        feature_names += [f"x{i}", f"y{i}", f"z{i}"]

    X = pd.DataFrame([features], columns=feature_names)

    # 5️⃣ Predict
    probs = model.predict_proba(X)[0]
    class_id = int(np.argmax(probs))
    confidence = float(probs[class_id])
    word = label_encoder.inverse_transform([class_id])[0]

    # 6️⃣ Confidence threshold
    if confidence < 0.25:
        word = "-"

    # 7️⃣ Return JSON
    return jsonify({
        "word": word,
        "confidence": round(confidence, 2)
    })


if __name__ == "__main__":
    app.run(debug=True)
