let predictionInterval = null;
let lastPrediction = "";
let currentLanguage = "english";
let voiceEnabled = true;
let hands;
let camera;
let predictionBuffer = [];
let stream = null;
let quizCategory = null;
let quizItems = [];
let currentAnswer = null;
let quizQuestions = [];
let currentQuestionIndex = 0;
let lastAnswer = null;


const translations = {
   english: {
       tagline: "YOUR KURAL YOUR KAI",
       welcomeText: "Welcome to KUKAI – an AI-powered educational platform for inclusive learning through sign language translation.",
       getStarted: "Get Started",
       selectLanguage: "Select Language",
       chooseLanguage: "Choose your preferred language for the app",
       selectMode: "Select Mode",
       selectModeDesc: "Choose how you want to communicate",
       signToText: "Sign to Text",
       signToTextDesc: "Convert sign language to text in real-time",
       textToSign: "Text to Sign",
       textToSignDesc: "Convert text to sign language animations",
       learnISL: "Learn ISL",
       learnISLDesc: "Learn Indian Sign Language basics",
       showGesture: "Show your sign language gestures to the camera",
       cameraOff: "Camera is off",
       pressStart: "Press Start Camera to begin",
       startCamera: "Start Camera",
       stopCamera: "Stop Camera",
       predictedText: "✨ Predicted Text:",
       back: "Back",
       convert: "Convert to Sign Language",
       typeHere: "Type text here...",
       signOutputHint: "Sign images will appear here",
       chooseCategory: "Choose a category to start learning",
       selectItem: "Select an item to learn its sign",
       quizCorrect: "Correct",
        quizWrong: "Wrong. Correct answer is",
        quizQuestionPrefix: "Which sign is",
        startQuiz: " Start Quiz",
        nextQuestion: "Next Question",
        exitQuiz: "Exit Quiz"

      
   },


   tamil: {
       tagline: "உங்கள் குரல் உங்கள் கை",
       welcomeText: "சைகை மொழி மொழிபெயர்ப்பின் மூலம் அனைவருக்கும் கல்வி வழங்கும் AI அடிப்படையிலான தளம்.",
       getStarted: "தொடங்கு",
       selectLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்",
       chooseLanguage: "பயன்பாட்டிற்கான மொழியைத் தேர்ந்தெடுக்கவும்",
       selectMode: "முறையைத் தேர்ந்தெடுக்கவும்",
       selectModeDesc: "தகவல் பரிமாற்ற முறையைத் தேர்ந்தெடுக்கவும்",
       signToText: "சைகை → உரை",
       signToTextDesc: "சைகை மொழியை நேரடியாக உரையாக மாற்று",
       textToSign: "உரை → சைகை",
       textToSignDesc: "உரையை சைகை மொழியாக மாற்று",
       learnISL: "ISL கற்றுக்கொள்ளுங்கள்",
       learnISLDesc: "இந்திய சைகை மொழி அடிப்படைகள்",
       showGesture: "கேமராவில் உங்கள் சைகைகளை காட்டுங்கள்",
       cameraOff: "கேமரா நிறுத்தப்பட்டுள்ளது",
       pressStart: "தொடங்க கேமராவை அழுத்தவும்",
       startCamera: "கேமராவை தொடங்கு",
       stopCamera: "கேமராவை நிறுத்து",
       predictedText: "✨ கணிக்கப்பட்ட உரை:",
       back: "பின்செல்",
       convert: "சைகை மொழியாக மாற்று",
       typeHere: "உரை உள்ளிடவும்...",
       signOutputHint: "சைகை படங்கள் இங்கே தோன்றும்",
       chooseCategory: "ஒரு வகையைத் தேர்ந்தெடுக்கவும்",
       selectItem: "சைகையை அறிய ஒரு உருப்படியைத் தேர்ந்தெடுக்கவும்",
       quizCorrect: "சரி",
        quizWrong: "தவறு. சரியான பதில்",
        quizQuestionPrefix: "எந்த சைகை",
        startQuiz: " வினாடி வினா தொடங்கு",
        nextQuestion: "அடுத்த கேள்வி",
        exitQuiz: "வினாவை முடி"


      
   }
};

const uiText = {
  english: {
    settings: "Settings",
    voiceOutput: "Voice Output",
    darkMode: "Dark Mode",
    predictionHistory: "Prediction History",
    view: "View",
    help: "How to use",
    close: "Close",
    nohistory: "No history available",
    clearhistory: "Clear History"
  },
  tamil: {
    settings: "அமைப்புகள்",
    voiceOutput: "குரல் வெளியீடு",
    darkMode: "இருள் முறை",
    predictionHistory: "முன்னறிவு வரலாறு",
    view: "பார்",
    help: "எப்படி பயன்படுத்துவது",
    close: "மூடு",
    nohistory: "வரலாறு இல்லை",
    clearhistory: "வரலாறு நீக்கு"
  }
};



function updateCategoryBoxes() {
 const map = {
   Alphabets: "cat-alphabets",
   Numbers: "cat-numbers",
   Days: "cat-days",
   Colours: "cat-colours",
   Relationships: "cat-relationships",
   Quality: "cat-quality",
   "Basic Words 1": "cat-basic1",
   "Basic Words 2": "cat-basic2"
 };


 Object.keys(map).forEach(category => {
   const el = document.getElementById(map[category]);
   if (!el) return;


   el.innerText =
     currentLanguage === "tamil"
       ? tamilLearnISL.categories[category]
       : category;
 });
}




// Toggle dark mode
function toggleDarkMode() {
   const isDark = document.getElementById("darkModeToggle").checked;


   document.body.classList.toggle("dark-mode", isDark);
   localStorage.setItem("darkMode", isDark);
}


// Load saved preference
window.addEventListener("DOMContentLoaded", () => {
   const darkMode = localStorage.getItem("darkMode") === "true";
   document.body.classList.toggle("dark-mode", darkMode);


   const toggle = document.getElementById("darkModeToggle");
   if (toggle) toggle.checked = darkMode;
});






const settingsBtn = document.getElementById("settingsBtn");
const settingsPopup = document.getElementById("settingsPopup");


settingsBtn.addEventListener("click", () => {
   settingsPopup.classList.toggle("hidden");
    applyUILanguage(currentLanguage);
});


function closeSettings() {
   settingsPopup.classList.add("hidden");
}


document.addEventListener("click", (e) => {
   if (!e.target.closest(".settings-wrapper")) {
       settingsPopup.classList.add("hidden");
   }
});






document.getElementById("voiceToggle").addEventListener("change", (e) => {
   voiceEnabled = e.target.checked;
   localStorage.setItem("voiceEnabled", voiceEnabled);
});


// restore on load
window.addEventListener("load", () => {
   const saved = localStorage.getItem("voiceEnabled");
   if (saved !== null) {
       voiceEnabled = saved === "true";
       document.getElementById("voiceToggle").checked = voiceEnabled;
   }
});








const predictionTamilMap = {
 FOOLISH: "முட்டாள்தனம்",
 SHORT: "குறுகியது",
 TALL: "உயரம்",
 HAPPY: "மகிழ்ச்சி",
 FLOWER: "மலர்",
 WEEK: "வாரம்",
 GREEN: "பச்சை",
 WHAT: "என்ன",
 REMEMBER: "நினைவில் வை",
 FOOD: "உணவு"
};






/* ================================
  TAMIL TRANSLATIONS – CATEGORIES + ITEMS
  ================================ */


const tamilLearnISL = {
 categories: {
   Alphabets: "எழுத்துக்கள்",
   Numbers: "எண்கள்",
   Days: "நாட்கள்",
   Colours: "நிறங்கள்",
   Relationships: "உறவுகள்",
   Quality: "தன்மைகள்",
   "Basic Words 1": "அடிப்படை சொற்கள் 1",
   "Basic Words 2": "அடிப்படை சொற்கள் 2"
 },


 items: {
   Alphabets: {
     A: "A", B: "B", C: "C", D: "D", E: "E", F: "F",
     G: "G", H: "H", I: "I", J: "J", K: "K", L: "L",
     M: "M", N: "N", P: "P", Q: "Q", R: "R",
     S: "S", T: "T", U: "U", V: "V", W: "W", X: "X",
     Y: "Y", Z: "Z"
   },


   Numbers: {
     1: "1", 2: "2", 3: "3", 4: "4", 5: "5",
     6: "6", 7: "7", 8: "8", 9: "9"
   },


   Days: {
     DAY: "நாள்",
     SUNDAY: "ஞாயிறு",
     MONDAY: "திங்கள்",
     TUESDAY: "செவ்வாய்",
     WEDNESDAY: "புதன்",
     THURSDAY: "வியாழன்",
     FRIDAY: "வெள்ளி",
     SATURDAY: "சனி"
   },


   Colours: {
     COLOUR: "நிறம்",
     BLACK: "கருப்பு",
     BLUE: "நீலம்",
     GREEN: "பச்சை",
     RED: "சிவப்பு",
     WHITE: "வெள்ளை",
     YELLOW: "மஞ்சள்"
   },


   Relationships: {
     MAN: "ஆண்",
     WOMAN: "பெண்",
     CHILD: "குழந்தை",
     MARRY: "திருமணம்",
     FAMILY: "குடும்பம்"
   },


   Quality: {
     FAT: "குண்டான",
     STRONG: "வலிமையான",
     SHORT: "குறுகிய",
     TALL: "உயரமான",
     HAPPY: "மகிழ்ச்சி",
     SAD: "வருத்தம்",
     FOOLISH: "முட்டாள்தனம்",
     GREEDY: "பேராசை"
   },


   "Basic Words 1": {
     CAMERA: "கேமரா",
     CAR: "கார்",
     FLOWER: "மலர்",
     FOOD: "உணவு",
     HOUSE: "வீடு",
     PLACE: "இடம்",
     TIME: "நேரம்",
     TREE: "மரம்",
     WORK: "வேலை"
   },


   "Basic Words 2": {
     ANSWER: "பதில்",
     QUESTION: "கேள்வி",
     DIFFICULT: "கடினம்",
     REMEMBER: "நினைவில் வை",
     UNDERSTAND: "புரிந்துகொள்",
     HOW: "எப்படி",
     THIS: "இது",
     WHAT: "என்ன"
   }
 }
};


const tamilToEnglishMap = {
 /* ---------- DAYS ---------- */
 "நாள்": "DAY",
 "ஞாயிறு": "SUNDAY",
 "திங்கள்": "MONDAY",
 "செவ்வாய்": "TUESDAY",
 "புதன்": "WEDNESDAY",
 "வியாழன்": "THURSDAY",
 "வெள்ளி": "FRIDAY",
 "சனி": "SATURDAY",


 /* ---------- COLOURS ---------- */
 "நிறம்": "COLOUR",
 "கருப்பு": "BLACK",
 "நீலம்": "BLUE",
 "பச்சை": "GREEN",
 "சிவப்பு": "RED",
 "வெள்ளை": "WHITE",
 "மஞ்சள்": "YELLOW",


 /* ---------- RELATIONSHIPS ---------- */
 "ஆண்": "MAN",
 "பெண்": "WOMAN",
 "குழந்தை": "CHILD",
 "திருமணம்": "MARRY",
 "குடும்பம்": "FAMILY",


 /* ---------- QUALITY ---------- */
 "குண்டான": "FAT",
 "வலிமையான": "STRONG",
 "குறுகிய": "SHORT",
 "உயரமான": "TALL",
 "மகிழ்ச்சி": "HAPPY",
 "வருத்தம்": "SAD",
 "முட்டாள்தனம்": "FOOLISH",
 "பேராசை": "GREEDY",


 /* ---------- BASIC WORDS 1 ---------- */
 "கேமரா": "CAMERA",
 "கார்": "CAR",
 "மலர்": "FLOWER",
 "உணவு": "FOOD",
 "வீடு": "HOUSE",
 "இடம்": "PLACE",
 "நேரம்": "TIME",
 "மரம்": "TREE",
 "வேலை": "WORK",


 /* ---------- BASIC WORDS 2 ---------- */
 "பதில்": "ANSWER",
 "கேள்வி": "QUESTION",
 "கடினம்": "DIFFICULT",
 "நினைவில் வை": "REMEMBER",
 "புரிந்துகொள்": "UNDERSTAND",
 "எப்படி": "HOW",
 "இது": "THIS",
 "என்ன": "WHAT",


 /* ---------- EXTRA (PREDICTION / COMMON) ---------- */
 "வாரம்": "WEEK"
};

const helpContent = {
  english: {
    title: "How to Use KUKAI",
    steps: [
      "Select your preferred language (English or Tamil).",
      "Choose a mode: Sign to Text, Text to Sign, or Learn ISL.",
      "In Sign to Text, start the camera and show hand signs.",
      "In Text to Sign, type a word to see sign images.",
      "In Learn ISL, choose a category and explore signs.",
      "Use Quiz Mode to test your sign language knowledge.",
      "Enable voice output to hear words spoken aloud.",
      "Use History to review previously detected signs."
    ]
  },

  tamil: {
    title: "KUKAI பயன்பாட்டு வழிகாட்டி",
    steps: [
      "உங்களுக்கு விருப்பமான மொழியை (தமிழ் / ஆங்கிலம்) தேர்வு செய்யவும்.",
      "ஒரு முறையை தேர்வு செய்யவும்: சைகை → உரை, உரை → சைகை, ISL கற்றல்.",
      "சைகை → உரை முறையில் கேமராவை தொடங்கி சைகைகளை காட்டவும்.",
      "உரை → சைகை முறையில் சொல் உள்ளிட்டு சைகை படங்களை பார்க்கவும்.",
      "ISL கற்றலில் வகையை தேர்ந்து சைகைகளை கற்றுக்கொள்ளவும்.",
      "Quiz Mode மூலம் உங்கள் அறிவை சோதிக்கவும்.",
      "Voice Output மூலம் சொற்களை ஒலியாக கேட்கலாம்.",
      "History மூலம் முன்பு கண்டறிந்த சைகைகளை பார்க்கலாம்."
    ]
  }
};

function openHelp(event) {
  if (event) event.stopPropagation();

  const popup = document.getElementById("helpPopup");
  const title = document.getElementById("helpTitle");
  const stepsList = document.getElementById("helpSteps");

  

  const content = helpContent[currentLanguage];

  title.innerText = content.title;
  stepsList.innerHTML = "";

  content.steps.forEach(step => {
    const li = document.createElement("li");
    li.innerText = step;
    stepsList.appendChild(li);
  });

  popup.classList.remove("hidden");
}

function closeHelp() {
  document.getElementById("helpPopup").classList.add("hidden");
  document.getElementById("settingsPopup").classList.remove("hidden");
}


// Generate particles
function generateParticles() {
   const particlesContainer = document.getElementById('particles');
   particlesContainer.innerHTML = '';
   for (let i = 0; i < 20; i++) {
       const particle = document.createElement('div');
       particle.className = 'particle';
       particle.style.left = Math.random() * 100 + '%';
       particle.style.top = Math.random() * 100 + '%';
       particle.style.width = (Math.random() * 4 + 2) + 'px';
       particle.style.height = particle.style.width;
       particle.style.animationDuration = (Math.random() * 3 + 2) + 's';
       particle.style.animationDelay = (Math.random() * 2) + 's';
       particlesContainer.appendChild(particle);
   }
}


generateParticles();


function updateLearnISLCategories() {
 document.querySelectorAll(".category-label").forEach(el => {
   const key = el.dataset.category;
   el.innerText =
     currentLanguage === "tamil"
       ? tamilLearnISL.categories[key] || key
       : key;
 });
}

function applyUILanguage(lang) {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (uiText[lang][key]) {
      el.textContent = uiText[lang][key];
    }
  });
}



/***********************
* LANGUAGE APPLY
***********************/
function applyLanguage(lang) {
 currentLanguage = lang;
 const t = translations[lang];


 document.querySelectorAll("[data-i18n]").forEach(el => {
   const key = el.dataset.i18n;
   if (t[key]) el.textContent = t[key];
 });


 document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
   const key = el.dataset.i18nPlaceholder;
   if (t[key]) el.placeholder = t[key];
 });
   applyUILanguage(lang);
   
 updateCategoryBoxes();
 updateLearnISLCategories();




 // ✅ VERY IMPORTANT
 if (document.getElementById("learnISLScreen")?.classList.contains("active")) {
   renderCategories(); // recreate category cards
 }
}




function selectLanguage(lang) {
 applyLanguage(lang);
 goToScreen("modeScreen");
}






// Screen navigation
function goToScreen(screenId) {
   document.querySelectorAll('.screen').forEach(screen => {
       screen.classList.remove('active');
   });
   document.getElementById(screenId).classList.add('active');
   generateParticles();
}












// Camera functionality








async function startCamera() {
   try {
       // ✅ CAMERA ACCESS IS HERE
       stream = await navigator.mediaDevices.getUserMedia({
           video: { width: 640, height: 480 }
       });


       const video = document.getElementById("cameraVideo");
       video.srcObject = stream;
       await video.play();


       // UI updates
       document.getElementById("cameraVideo").classList.remove("hidden");
       document.getElementById("cameraPlaceholder").classList.add("hidden");
       document.getElementById("liveIndicator").classList.remove("hidden");
       document.getElementById("startCameraBtn").classList.add("hidden");
       document.getElementById("stopCameraBtn").classList.remove("hidden");


       // 🔁 start prediction loop
       predictionInterval = setInterval(captureAndPredict, 400);


       console.log("Camera started successfully");


   } catch (err) {
       alert("Camera access failed. Close other apps using camera.");
       console.error(err);
   }
}




async function onResults(results) {
   if (!results.multiHandLandmarks) {
       updatePrediction("-");
       return;
   }


   const landmarks = results.multiHandLandmarks[0];
   let features = [];


   landmarks.forEach(lm => {
       features.push(lm.x, lm.y, lm.z);
   });


   try {
       const response = await fetch("http://127.0.0.1:5000/predict", {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({ landmarks: features })
       });


       const data = await response.json();
       const stableWord = smoothPrediction(data.word);
       updatePrediction(stableWord);


   } catch (err) {
       console.error("Prediction error:", err);
   }
}












function stopCamera() {
   // 1️⃣ Stop the prediction loop
   if (predictionInterval) {
       clearInterval(predictionInterval);
       predictionInterval = null;
   }


   // 2️⃣ Stop all media tracks
   if (stream) {
       stream.getTracks().forEach(track => track.stop());
       stream = null;
   }


   // 3️⃣ Reset video element
   const video = document.getElementById('cameraVideo');
   video.srcObject = null;


   // 4️⃣ Update UI
   document.getElementById('cameraVideo').classList.add('hidden');
   document.getElementById('cameraPlaceholder').classList.remove('hidden');
   document.getElementById('liveIndicator').classList.add('hidden');
   document.getElementById('startCameraBtn').classList.remove('hidden');
   document.getElementById('stopCameraBtn').classList.add('hidden');


   // 5️⃣ Clear prediction buffer & text
   predictionBuffer.length = 0;
   document.getElementById("predictionText").innerText = "-";


   console.log("Camera stopped successfully ✅");
}








// ---------------- PREDICTION ----------------
function captureAndPredict() {
   const video = document.getElementById("cameraVideo");
   if (!video || video.videoWidth === 0) return;


   const canvas = document.createElement("canvas");
   canvas.width = video.videoWidth;
   canvas.height = video.videoHeight;


   const ctx = canvas.getContext("2d");
   ctx.drawImage(video, 0, 0, canvas.width, canvas.height);


   canvas.toBlob(blob => {
       const formData = new FormData();
       formData.append("image", blob, "frame.jpg");


       fetch("http://127.0.0.1:5000/predict", {
           method: "POST",
           body: formData
       })
       .then(res => res.json())
       .then(data => {
           console.log("Backend response:", data);


           const word = data.word || "-";


           // ⭐ Use smoothing properly
           const stableWord = smoothPrediction(word);


           updatePrediction(stableWord);


       })
       .catch(err => console.error("Prediction error:", err));


   }, "image/jpeg");
  
}


function smoothPrediction(word) {
   predictionBuffer.push(word);


   if (predictionBuffer.length > 7) {
       predictionBuffer.shift();
   }


   const freq = {};
   predictionBuffer.forEach(w => freq[w] = (freq[w] || 0) + 1);


   for (let key in freq) {
       if (freq[key] >= 4 && key !== "-") {
           return key;
       }
   }
   return "-";
}




function updatePrediction(word) {
 const output =
   currentLanguage === "tamil"
     ? predictionTamilMap[word] || word
     : word;


 document.getElementById("predictionText").innerText = output;
 if (output !== "-" && output !== lastPrediction) {
   speakText(output);
   saveToHistory(output);
   lastPrediction = output;
 }
}


function saveToHistory(text) {
   const history = JSON.parse(localStorage.getItem("signHistory")) || [];


   const entry = {
       text: text,
       time: new Date().toLocaleString()
   };


   history.unshift(entry); // newest on top
   localStorage.setItem("signHistory", JSON.stringify(history));
}


function openHistory() {
   const historyPopup = document.getElementById("historyPopup");
   const historyList = document.getElementById("historyList");


   historyList.innerHTML = "";


   const history = JSON.parse(localStorage.getItem("signHistory")) || [];


   if (history.length === 0) {
       historyList.innerHTML = uiText[currentLanguage].nohistory;
   } else {
       history.forEach(item => {
           const li = document.createElement("li");
           li.innerHTML = `<strong>${item.text}</strong><br><small>${item.time}</small>`;
           historyList.appendChild(li);
       });
   }


   historyPopup.classList.remove("hidden");
}


function closeHistory() {
   document.getElementById("historyPopup").classList.add("hidden");
}


function clearHistory() {
   localStorage.removeItem("signHistory");
   openHistory();
}




// Text to Sign conversion
function convertText() {
   let input = document.getElementById("textInput").value.trim();


   if (currentLanguage === "tamil") {
       input = tamilToEnglishMap[input] || "";
   }


   input = input.toUpperCase();


   // 🔊 Speak input text
   speakText(
       currentLanguage === "tamil"
           ? document.getElementById("textInput").value.trim()
           : input
   );




   const output = document.getElementById("signOutput");


   output.innerHTML = "";


   if (!input) {
       output.innerHTML = "<p>Please type text</p>";
       return;
   }


   const words = input.split(" ");


   words.forEach(word => {
       const wordImg = document.createElement("img");
      
       wordImg.src = `assets/text_to_sign_assets/english/words/${word}.png`;
       wordImg.className = "sign-img";
       wordImg.style.width = "320px";
       wordImg.style.maxWidth = "90%";
       wordImg.style.height = "auto";




       wordImg.onload = () => {
           output.appendChild(wordImg);
       };


       wordImg.onerror = () => {
           for (let char of word) {
               const charImg = document.createElement("img");
              
               charImg.style.width = "120px";
               charImg.style.height = "auto";


               wordImg.src = `assets/text_to_sign_assets/english/words/${word}.png`;




               charImg.className = "sign-char";
              
               charImg.onerror = () => {
                   charImg.style.display = "none";
               };


               output.appendChild(charImg);
           }
       };
   });
  
}






// Category data
const categoryData = {
   'Alphabets': {
       items: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'],
       gradient: 'gradient-red-pink'
   },
   'Numbers': {
       items: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
       gradient: 'gradient-blue-cyan'
   },
   'Days': {
       items: ['DAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'],
       gradient: 'gradient-purple-indigo'
   },
   'Colours': {
       items: ['COLOUR', 'BLACK', 'BLUE', 'GREEN', 'RED', 'WHITE', 'YELLOW'],
       gradient: 'gradient-yellow-orange'
   },
   'Relationships': {
       items: ['MAN', 'WOMAN', 'CHILD', 'MARRY', 'FAMILY'],
       gradient: 'gradient-green-emerald'
   },
   'Quality': {
       items: ['FAT', 'STRONG', 'SHORT', 'TALL', 'HAPPY', 'SAD', 'FOOLISH', 'GREEDY'],
       gradient: 'gradient-amber-yellow'
   },
   'Basic Words 1': {
       items: ['CAMERA', 'CAR', 'FLOWER', 'FOOD', 'HOUSE', 'PLACE', 'TIME', 'TREE', 'WORK'],
       gradient: 'gradient-teal-cyan'
   },
   'Basic Words 2': {
       items: ['ANSWER', 'QUESTION', 'DIFFICULT', 'REMEMBER', 'UNDERSTAND', 'HOW', 'THIS', 'WHAT'],
       gradient: 'gradient-rose-pink'
   }
};


// Category selection
let selectedCategory = null;
function selectCategory(category) {
   selectedCategory = category;
   const data = categoryData[category];
   const t = translations[currentLanguage];
   // Update title
   const titleElement = document.getElementById("categoryTitle");
   titleElement.innerText =
       currentLanguage === "tamil"
           ? tamilLearnISL.categories[category]
           : selectedCategory;


   // 🔊 Speak category title
   speakText(titleElement.innerText);


  
   // Get gradient color
   const gradientMap = {
       'gradient-red-pink': 'linear-gradient(90deg, #f87171, #ec4899)',
       'gradient-blue-cyan': 'linear-gradient(90deg, #60a5fa, #22d3ee)',
       'gradient-purple-indigo': 'linear-gradient(90deg, #a78bfa, #818cf8)',
       'gradient-yellow-orange': 'linear-gradient(90deg, #fbbf24, #fb923c)',
       'gradient-green-emerald': 'linear-gradient(90deg, #4ade80, #10b981)',
       'gradient-amber-yellow': 'linear-gradient(90deg, #fbbf24, #fde047)',
       'gradient-teal-cyan': 'linear-gradient(90deg, #2dd4bf, #22d3ee)',
       'gradient-rose-pink': 'linear-gradient(90deg, #fb7185, #ec4899)'
   };
  
   const gradient = gradientMap[data.gradient];
   titleElement.style.background = gradient;
   titleElement.style.webkitBackgroundClip = 'text';
   titleElement.style.webkitTextFillColor = 'transparent';
   titleElement.style.backgroundClip = 'text';
  
   // Create items
   const itemsContainer = document.getElementById('categoryItems');
   itemsContainer.innerHTML = '';
  
   data.items.forEach((item, index) => {
       const button = document.createElement('button');
       button.className = `card item-card ${data.gradient}`;


       const categoryLabel =
           currentLanguage === "tamil"
               ? tamilLearnISL.categories[category] || category
               : category;


      
       button.style.animationDelay = `${index * 0.05}s`;
       button.innerHTML = `
           <div class="card-content">
               <div style="font-size: 1.5rem; font-weight: 900;">
                  ${
                       currentLanguage === "tamil"
                           ? tamilLearnISL.items[selectedCategory]?.[item] || item
                           : item
                   }


               </div>


           </div>
       `;
       button.onclick = () => selectItem(item);
       itemsContainer.appendChild(button);


   });
  
   goToScreen('categoryDetailScreen');
}


function selectItem(item) {
   const img = document.getElementById('signImage');
   const title = document.getElementById('signTitle');


   const folderMap = {
       'Alphabets': 'alphabets',
       'Numbers': 'numbers',
       'Days': 'days',
       'Colours': 'colours',
       'Relationships': 'relationships',
       'Quality': 'quality',
       'Basic Words 1': 'basic_words_1',
       'Basic Words 2': 'basic_words_2'
   };


   const folder = folderMap[selectedCategory];


   img.src = `assets/signs/english/${folder}/${item}.png?v=${Date.now()}`;


   title.innerText =
       currentLanguage === "tamil"
           ? tamilLearnISL.items[selectedCategory]?.[item] || item
           : item;


   // 🔊 Speak item name
   speakText(title.innerText);


   goToScreen('signDisplayScreen');
}
function startQuiz() {
 quizCategory = selectedCategory;
 quizItems = categoryData[quizCategory].items.slice();


 lastAnswer = null;
 currentAnswer = null;


 goToScreen("quizScreen");
 generateQuizQuestion();
}




function generateQuizQuestion() {


   const container = document.getElementById("quizOptions");
   container.innerHTML = ""; // already there 👍


// reset pointer events safety


   document.getElementById("nextQuestionBtn").classList.add("hidden");


   do {
       currentAnswer = quizItems[Math.floor(Math.random() * quizItems.length)];
   }
       while (currentAnswer === lastAnswer && quizItems.length > 1);


       lastAnswer = currentAnswer;


    const displayWord =
        currentLanguage === "tamil"
            ? tamilLearnISL.items[quizCategory]?.[currentAnswer] || currentAnswer
            : currentAnswer;

    document.getElementById("quizQuestion").innerText =
        currentLanguage === "tamil"
            ? `${translations.tamil.quizQuestionPrefix} "${displayWord}"?`
            : `${translations.english.quizQuestionPrefix} "${displayWord}"?`;



 // Pick 3 wrong options
   const shuffled = quizItems.filter(i => i !== currentAnswer)
       .sort(() => 0.5 - Math.random())
       .slice(0, 3);


   const options = [...shuffled, currentAnswer]
       .sort(() => 0.5 - Math.random());


   const folderMap = {
       Alphabets: "alphabets",
       Numbers: "numbers",
       Days: "days",
       Colours: "colours",
       Relationships: "relationships",
       Quality: "quality",
       "Basic Words 1": "basic_words_1",
       "Basic Words 2": "basic_words_2"
       };


   options.forEach(opt => {
       const img = document.createElement("img");
       img.src = `assets/signs/english/${folderMap[quizCategory]}/${opt}.png`;
       img.className = "quiz-option";


       img.onclick = () => checkAnswer(opt, img);


       container.appendChild(img);
   });


  


}


function checkAnswer(selected, imgEl) {
 const options = document.querySelectorAll(".quiz-option");
 options.forEach(o => o.style.pointerEvents = "none");

 const answerWord =
  currentLanguage === "tamil"
    ? tamilLearnISL.items[quizCategory]?.[currentAnswer] || currentAnswer
    : currentAnswer;

if (selected === currentAnswer) {
  imgEl.classList.add("correct");
  speakText(translations[currentLanguage].quizCorrect);
} else {
  imgEl.classList.add("wrong");

  options.forEach(o => {
    if (o.src.includes(`/${currentAnswer}.png`)) {
      o.classList.add("correct");
    }
  });

  speakText(
    `${translations[currentLanguage].quizWrong} ${answerWord}`
  );
}

 document.getElementById("nextQuestionBtn").classList.remove("hidden");
}




function exitQuiz() {


 // reset quiz state
 currentAnswer = null;
 lastAnswer = null;
 quizItems = [];


 // clear UI
 document.getElementById("quizOptions").innerHTML = "";
 document.getElementById("quizQuestion").innerText = "";
 document.getElementById("nextQuestionBtn").classList.add("hidden");


 // 🔥 THIS IS THE KEY LINE
 goToScreen("categoryDetailScreen"); // 🔁 change ID if your item page id is different
}








function speakText(text) {
 if (!voiceEnabled || !text || text === "-") return;


 window.speechSynthesis.cancel();


 const utterance = new SpeechSynthesisUtterance(text);
 utterance.lang = currentLanguage === "tamil" ? "ta-IN" : "en-IN";
 utterance.rate = 0.9;


 window.speechSynthesis.speak(utterance);
}


document.addEventListener("DOMContentLoaded", () => {


 const nextBtn = document.getElementById("nextQuestionBtn");
 if (nextBtn) {
   nextBtn.addEventListener("click", generateQuizQuestion);
 }






});



