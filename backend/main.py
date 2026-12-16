
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="SPACE EXPLORER AI",
    description="Autonomous Astronomical Research System",
    version="1.0.0"
)

# Разрешаем обращаться к Backend с локального и опубликованного Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://space-explorer-ai-eta.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Список поддерживаемых объектов для первого прототипа
PLANETS = {
    "mercury": "Меркурий",
    "venus": "Венера",
    "earth": "Земля",
    "mars": "Марс",
    "jupiter": "Юпитер",
    "saturn": "Сатурн",
    "uranus": "Уран",
    "neptune": "Нептун",
    "moon": "Луна"
}


class ResearchRequest(BaseModel):
    query: str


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


@app.post("/api/research")
def research(request: ResearchRequest):
    query = request.query.strip().lower()

    if not query:
        return {
            "status": "error",
            "message": "Please enter an astronomical object."
        }

    for key, name in PLANETS.items():
        if key in query or name.lower() in query:
            return {
                "status": "success",
                "object": name,
                "query": request.query,
                "message": f"Объект {name} найден в каталоге SPACE EXPLORER AI."
            }

    return {
        "status": "not_found",
        "query": request.query,
        "message": "Объект пока не найден в каталоге системы."
    }
