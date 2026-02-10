import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"

import cv2
import mediapipe as mp
import numpy as np
import joblib
import pandas as pd

# Load model
model = joblib.load("isl_rf_model.pkl")
label_encoder = joblib.load("label_encoder.pkl")

mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.7
)

cap = cv2.VideoCapture(0)

last_pred = None
stable_count = 0
display_text = "-"
display_conf = 0.0

CONF_THRESHOLD = 0.25     # lowered (important)
STABLE_FRAMES = 6         # frames needed

while True:
    ret, frame = cap.read()
    if not ret:
        break

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = hands.process(rgb)

    if result.multi_hand_landmarks:
        landmarks = result.multi_hand_landmarks[0]
        mp.solutions.drawing_utils.draw_landmarks(
            frame, landmarks, mp_hands.HAND_CONNECTIONS
        )

        features = []
        for lm in landmarks.landmark:
            features.extend([lm.x, lm.y, lm.z])

        cols = []
        for i in range(21):
            cols += [f"x{i}", f"y{i}", f"z{i}"]

        X = pd.DataFrame([features], columns=cols)

        probs = model.predict_proba(X)[0]
        class_id = np.argmax(probs)
        confidence = probs[class_id]
        current_pred = label_encoder.inverse_transform([class_id])[0]

        print(f"Pred: {current_pred}  Confidence: {confidence:.3f}")

        # ---- Stability logic ----
        if confidence > CONF_THRESHOLD:
            if current_pred == last_pred:
                stable_count += 1
            else:
                stable_count = 1
                last_pred = current_pred

            if stable_count >= STABLE_FRAMES:
                display_text = current_pred
                display_conf = confidence
        else:
            stable_count = 0

    # ---- UI ----
    cv2.putText(
        frame,
        f"{display_text}",
        (30, 50),
        cv2.FONT_HERSHEY_SIMPLEX,
        1.4,
        (0, 255, 0),
        3
    )

    cv2.putText(
        frame,
        f"Conf: {display_conf:.2f}",
        (30, 90),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.9,
        (255, 255, 255),
        2
    )

    cv2.imshow("ISL Prediction - RF", frame)
    if cv2.waitKey(1) & 0xFF == 27:
        break

cap.release()
cv2.destroyAllWindows()
