from fastapi import FastAPI, UploadFile, File, Form;
from fastapi.middleware.cors import CORSMiddleware;
import pandas as pd
from anomaly import detect_anomalies

app= FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_headers=["*"],
    allow_methods=["*"],
    allow_credentials = True
)

@app.get("/")
def home():
    return {"message":"CSV Anomaly Detector API is running"}

@app.post("/analyze")
async def analyze_csv(
    file: UploadFile = File(...),
    method: str = Form("iqr")
):

    df = pd.read_csv(file.file)

    anomalies = detect_anomalies(df, method)

    preview = df.head(10).fillna("").to_dict(orient="records")

    numeric_data = {}
    for column in df.select_dtypes(include="number").columns:
        numeric_data[column] = df[column].dropna().tolist()

    return{
        "rows":len(df),
        "columns":len(df.columns),
        "anomaly_count": len(anomalies),
        "anomaly_rows": anomalies,
        "preview": preview,
        "numeric_data": numeric_data,
        "method": method
    }

