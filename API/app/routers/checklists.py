from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import SessionLocal
import models, schemas


router = APIRouter(prefix="/checklists", tags=["Checklists"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/", response_model=List[schemas.ChecklistRead])
def list_checklists(db: Session = Depends(get_db)):
    checklists = db.query(models.Checklists).all()
    return checklists


@router.post("/", response_model=schemas.ChecklistRead, status_code=status.HTTP_201_CREATED)
def create_checklist(payload: schemas.ChecklistCreate, db: Session = Depends(get_db)):
    checklist = models.Checklists(name=payload.name, created_by=payload.created_by)
    db.add(checklist)
    db.flush()

    if payload.items:
        for item in payload.items:
            db.add(
                models.ChecklistItems(
                    checklist_id=checklist.id,
                    description=item.description,
                    risk_weight=item.risk_weight,
                )
            )

    db.commit()
    db.refresh(checklist)
    return checklist


@router.get("/{checklist_id}", response_model=schemas.ChecklistRead)
def get_checklist(checklist_id: int, db: Session = Depends(get_db)):
    checklist = db.query(models.Checklists).filter(models.Checklists.id == checklist_id).first()
    if not checklist:
        raise HTTPException(status_code=404, detail="Checklist not found")
    return checklist


@router.put("/{checklist_id}", response_model=schemas.ChecklistRead)
def update_checklist(checklist_id: int, payload: schemas.ChecklistUpdate, db: Session = Depends(get_db)):
    checklist = db.query(models.Checklists).filter(models.Checklists.id == checklist_id).first()
    if not checklist:
        raise HTTPException(status_code=404, detail="Checklist not found")

    if payload.name is not None:
        checklist.name = payload.name
    if payload.created_by is not None:
        checklist.created_by = payload.created_by

    db.commit()
    db.refresh(checklist)
    return checklist


@router.delete("/{checklist_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_checklist(checklist_id: int, db: Session = Depends(get_db)):
    checklist = db.query(models.Checklists).filter(models.Checklists.id == checklist_id).first()
    if not checklist:
        raise HTTPException(status_code=404, detail="Checklist not found")

    # Manually delete items (no ON DELETE CASCADE defined)
    db.query(models.ChecklistItems).filter(models.ChecklistItems.checklist_id == checklist_id).delete()
    db.delete(checklist)
    db.commit()
    return None


