
##  Project Structure

# KUKAI – AI Powered Indian Sign Language Learning & Translation System

KUKAI is an AI-powered educational platform designed to make learning **inclusive and accessible** for hearing-impaired students using **Indian Sign Language (ISL)**.  
Built under the theme **AI for Education**, KUKAI bridges the communication gap between deaf/mute learners and traditional educational systems.

---

##  Features

### 🔹 Sign to Text
- Uses real-time camera input
- Detects hand gestures using AI
- Converts Indian Sign Language signs into readable text

### 🔹 Text to Sign
- Converts typed words into ISL sign images
- Supports **English and Tamil**
- Useful for vocabulary and concept learning

### 🔹 Learn ISL
Structured learning modules:
- Alphabets
- Numbers
- Days
- Colours
- Relationships
- Qualities
- Basic Words

### 🔹 Quiz Mode
- Image-based multiple-choice questions
- Reinforces learning through assessment
- Voice feedback support
- Multilingual (English & Tamil)

### 🔹 Accessibility
- Offline learning support
- Designed for rural and low-connectivity areas
- Simple and visual UI

---

##  Technologies Used

### Artificial Intelligence
- **TensorFlow** – Model training and inference
- **Machine Learning** – Gesture classification

### Computer Vision
- **MediaPipe Hands** – Hand landmark detection
- **OpenCV** – Image processing

### Backend
- **Python**
- **Flask** – REST API for AI predictions

### Frontend
- **HTML**
- **CSS**
- **JavaScript**

### Other
- Speech synthesis for feedback
- Bilingual UI (English & Tamil)

---

## System Architecture

1. Camera captures hand gestures
2. MediaPipe extracts hand landmarks (21 points)
3. Landmarks passed to TensorFlow model
4. Model predicts sign class
5. Output converted to text / learning feedback
6. Quiz engine evaluates responses

---

## Project Structure


KUKAI/
│
├── backend/
│ ├── app.py
│ ├── model/
│ └── utils/
│
├── frontend/
│ ├── index.html
│ ├── css/
│ ├── js/
│ └── assets/
│
├── requirements.txt
└── README.md


---

##  Installation & Setup

1️⃣ Clone the Repository
```bash
git clone https://github.com/AmthuzZafrin/KUKAI.git
cd KUKAI

2️⃣ Create Virtual Environment
python3 -m venv venv
source venv/bin/activate

3️⃣ Install Dependencies
pip install -r requirements.txt

4️⃣ Run Backend
cd backend
python app.py

5️⃣ Run Frontend

Open frontend/index.html in Google Chrome.

Offline Usage

✔ Works offline once installed
✔ AI inference runs locally
✔ No continuous internet required

Educational Impact

Promotes inclusive education
Supports deaf and mute learners
Helps rural students through Tamil language support
Enables self-paced learning

Future Enhancements

Sentence-level sign recognition
Mobile application (Android)
Animated sign avatars
AI-based learning analytics
More regional languages

License

This project is developed for educational and social impact purposes.

Acknowledgements

Indian Sign Language datasets
MediaPipe & TensorFlow open-source communities
Educators and accessibility advocates

Author

Amthuz Zafrin F
AI Engineering Student
Building AI for Inclusive Education