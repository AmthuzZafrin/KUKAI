import cv2
import mediapipe as mp
import csv
import time
import os

SIGNS = [
    "FOOLISH", "SHORT", "TALL", "HAPPY",
    "FLOWER", "WEEK", "GREEN", "WHAT",
    "REMEMBER", "FOOD"
]

SAMPLES_PER_SIGN = 1000
CSV_FILE = "landmarks.csv"

mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.7
)
mp_draw = mp.solutions.drawing_utils

# Create CSV
with open(CSV_FILE, "w", newline="") as f:
    writer = csv.writer(f)
    header = ["label"]
    for i in range(21):
        header += [f"x{i}", f"y{i}", f"z{i}"]
    writer.writerow(header)

cap = cv2.VideoCapture(0)

for sign in SIGNS:
    print(f"\nGet ready for sign: {sign}")
    print("Starting in 5 seconds...")
    time.sleep(5)

    count = 0
    while count < SAMPLES_PER_SIGN:
        ret, frame = cap.read()
        if not ret:
            continue

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = hands.process(rgb)

        if result.multi_hand_landmarks:
            landmarks = result.multi_hand_landmarks[0]
            mp_draw.draw_landmarks(frame, landmarks, mp_hands.HAND_CONNECTIONS)

            row = [sign]
            for lm in landmarks.landmark:
                row.extend([lm.x, lm.y, lm.z])

            with open(CSV_FILE, "a", newline="") as f:
                writer = csv.writer(f)
                writer.writerow(row)

            count += 1

        cv2.putText(
            frame, f"{sign} : {count}/{SAMPLES_PER_SIGN}",
            (10, 40), cv2.FONT_HERSHEY_SIMPLEX, 1,
            (0, 255, 0), 2
        )

        cv2.imshow("Data Collection", frame)
        if cv2.waitKey(1) & 0xFF == 27:
            break

cap.release()
cv2.destroyAllWindows()
print("Dataset collection complete ✅")
