from fastapi import FastAPI

app = FastAPI(title="Shadow Practice API")

exercises = [
    {"id": 1, "text": "Hello, how are you today?"},
    {"id": 2, "text": "I would like to practice my English speaking."},
    {"id": 3, "text": "Could you repeat that, please?"},
]


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/exercises")
def get_exercises():
    return exercises