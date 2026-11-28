# PulseCheck — End-to-end heart disease explorer

Interactive web app around the existing Jupyter notebook. The notebook is **not** modified. Modeling matches the notebook:

- Dataset: UCI heart-disease CSV (`age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal`, target `1`/`0`)
- No scaling or encoding
- `np.random.seed(42)` then `train_test_split(test_size=0.2)`
- Final model: `LogisticRegression(C=0.23357214690901212, solver="liblinear")`
- Prediction runs **in the browser** from `frontend/src/model.json` (`sigmoid(coef · x + intercept)`). No localhost API.

Educational project, not a medical diagnosis.

GitHub: https://github.com/aarya2826/end-to-end-heart-disease

## Open anytime (Windows)

Double-click **`start.bat`** or the **PulseCheck Heart App** Desktop shortcut. That starts Vite and opens **http://localhost:5173/**.

When you are finished, close the black window or double-click **`stop.bat`**.

## Local frontend

```powershell
cd "$env:USERPROFILE\Desktop\End-To-End Heart Disease\frontend"
copy .env.example .env.local
# paste your Firebase values into .env.local
npm install
npm run dev
```

Optional (re-export the model after retraining):

```powershell
cd "$env:USERPROFILE\Desktop\End-To-End Heart Disease"
.\.venv\Scripts\python.exe backend\train.py
.\.venv\Scripts\python.exe backend\export_model.py
```

## Firestore rules (paste in Firebase Console)

Firebase Console → Firestore Database → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/checks/{checkId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Also saved as `firestore.rules` in this repo.

## Deploy: Firebase + Vercel (from GitHub)

### 1. Create the Firebase project

1. Open [https://console.firebase.google.com](https://console.firebase.google.com) and click **Add project**.
2. Name it (e.g. `pulsecheck-heart`) and create it.
3. Click the **Web** icon (`</>`) to add an app. Nickname it `pulsecheck`. Do **not** require hosting setup.
4. Copy the config object (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).

### 2. Enable Auth + Firestore

1. **Build → Authentication → Get started → Sign-in method**
   - Enable **Email/Password**
   - Enable **Google** (set a support email)
2. **Authentication → Settings → Authorized domains**
   - Keep `localhost`
   - After Vercel deploy, add your Vercel domain (example: `end-to-end-heart-disease.vercel.app`) — host only, no `https://`
3. **Build → Firestore Database → Create database**
   - Start in **production mode**
   - Pick a region
   - Paste the rules above → **Publish**

### 3. Local env file

In `frontend/.env.local` (never commit this):

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 4. Vercel from GitHub

1. Open [https://vercel.com](https://vercel.com) → **Add New → Project** → import `aarya2826/end-to-end-heart-disease`.
2. Set **Root Directory** to `frontend`.
3. Framework: Vite. Build command: `npm run build`. Output: `dist`.
4. **Environment variables** — add the same six `VITE_FIREBASE_*` keys (Production + Preview).
5. Deploy.
6. Copy the Vercel domain, add it to Firebase Auth **Authorized domains**.
7. Redeploy if you added env vars after the first build.

`frontend/vercel.json` already rewrites all routes to `index.html`.
