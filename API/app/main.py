from fastapi import FastAPI, Depends
from fastapi import HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
import crud, schemas
from fastapi.middleware.cors import CORSMiddleware
from routers import inspections as inspections_router
from routers import checklists as checklists_router
from routers import analytics as analytics_router

app = FastAPI()
origins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,     # or ["*"] for all
    allow_credentials=True,
    allow_methods=["*"],       # allows GET, POST, PUT, DELETE, OPTIONS
    allow_headers=["*"],       # allows Authorization, Content-Type, etc.
)
Base.metadata.create_all(bind=engine)

# app = FastAPI(title="Warehouse Inspection API")

# DB Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
@app.post("/login", response_model=schemas.LoginResponse, tags=["Login"])
def login(request: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = crud.authenticate_user(db, request.EmailId, request.Password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {
        "id": user.idusers,
        "UserName": user.UserName,
        "Role": user.Role,
        "EmailId": user.EmailId,
        "message": "Login successful"
    }




app.include_router(checklists_router.router)
app.include_router(inspections_router.router)
app.include_router(analytics_router.router, prefix="/analytics", tags=["Analytics"])