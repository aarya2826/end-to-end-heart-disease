# PulseCheck — End-to-end heart disease explorer

Interactive web app around the existing Jupyter notebook. The notebook is **not** modified. Modeling matches the notebook:

- Dataset: UCI heart-disease CSV (`age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal`, target `1`/`0`)
- No scaling or encoding
- `np.random.seed(42)` then `train_test_split(test_size=0.2)`
- Final model: `LogisticRegression(C=0.23357214690901212, solver="liblinear")`

Educational project, not a medical diagnosis.

## Open anytime (Windows)

Double-click **`start.bat`** in this folder, or use the **PulseCheck Heart App** shortcut on your Desktop.

That starts the saved backend, starts the website, and opens **http://localhost:5173/** in your browser.

When you are finished, close the two black terminal windows or double-click **`stop.bat`**.

The backend lives in `backend/` and is saved on GitHub: https://github.com/aarya2826/end-to-end-heart-disease

## Folder layout

- `End-To-End Heart Disease.ipynb` — original notebook (untouched)
- `data/heart-disease.csv` — local copy of the training CSV
- `backend/` — FastAPI API and training script
- `frontend/` — React + Vite UI
- `model/` — saved `model.joblib` plus metrics/insights JSON (created by training)

## Run on Windows (PowerShell)

Open PowerShell in this project folder:

```powershell
cd "$env:USERPROFILE\Desktop\End-To-End Heart Disease"
```

### 1. Python API

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python backend/train.py
uvicorn backend.app:app --reload --host 127.0.0.1 --port 8000
```

If `python` is not on your PATH, use `py -3` in place of `python`.

API docs: http://127.0.0.1:8000/docs

### 2. Frontend (new terminal)

```powershell
cd "$env:USERPROFILE\Desktop\End-To-End Heart Disease\frontend"
npm install
npm run dev
```

Open **http://localhost:5173**

The UI calls `http://127.0.0.1:8000`. Keep uvicorn running.

## API

- `POST /predict` — 13 features → `{ prediction, probability, contributions }`
- `GET /metrics` — test-set accuracy / precision / recall / F1 (plus cross-validated copies)
- `GET /insights` — chart payloads matching the notebook visuals
