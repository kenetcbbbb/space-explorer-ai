
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="SPACE EXPLORER AI",
    description="Autonomous Astronomical Research System",
    version="1.0.0"
)

# Разрешаем Frontend обращаться к Backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "system": "SPACE EXPLORER AI",
        "status": "online",
        "message": "Astronomical research system is running."
    }


@app.get("/api/health")
def health():
    return {
        "backend": "online",
        "python": "active",
        "system": "ready"
    }
