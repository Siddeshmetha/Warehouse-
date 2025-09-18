from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from database import SessionLocal
import models, schemas


router = APIRouter(prefix="/inspections", tags=["Inspections"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def calculate_risk_score(items: List[models.InspectionItems], db: Session) -> float:
    total = 0.0
    for item in items:
        checklist_item = db.query(models.ChecklistItems).filter(models.ChecklistItems.id == item.checklist_item_id).first()
        if not checklist_item:
            continue
        weight = checklist_item.risk_weight or 0.0
        # Penalize fails, neutral for na, no penalty for pass
        if item.status == 'fail':
            total += weight
    return float(total)


@router.post("/", response_model=schemas.InspectionRead, status_code=status.HTTP_201_CREATED)
def create_inspection(payload: schemas.InspectionCreate, db: Session = Depends(get_db)):
    # Create inspection
    inspection = models.Inspections(
        Warehouse_Id=payload.warehouse_id,
        Inspector_Id=payload.inspector_id,
        Manager_Id=payload.manager_id,
        Data=payload.data,
        Status=payload.status,
        Remarks=payload.remarks,
    )
    db.add(inspection)
    db.flush()

    # Add items
    items: List[models.InspectionItems] = []
    if payload.items:
        for pi in payload.items:
            item = models.InspectionItems(
                inspection_id=inspection.Id_Inspections,
                checklist_item_id=pi.checklist_item_id,
                status=pi.status,
                notes=pi.notes,
            )
            db.add(item)
            items.append(item)

    # Compute initial risk score
    inspection.Risk_Score = calculate_risk_score(items, db)

    db.commit()
    db.refresh(inspection)
    return inspection


@router.get("/{inspection_id}", response_model=schemas.InspectionRead)
def get_inspection(inspection_id: int, db: Session = Depends(get_db)):
    inspection = db.query(models.Inspections).filter(models.Inspections.Id_Inspections == inspection_id).first()
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")
    return inspection


@router.put("/{inspection_id}", response_model=schemas.InspectionRead)
def update_inspection(inspection_id: int, payload: schemas.InspectionUpdate, db: Session = Depends(get_db)):
    inspection = db.query(models.Inspections).filter(models.Inspections.Id_Inspections == inspection_id).first()
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")

    if payload.data is not None:
        inspection.Data = payload.data
    if payload.status is not None:
        inspection.Status = payload.status
    if payload.remarks is not None:
        inspection.Remarks = payload.remarks
    if payload.risk_score is not None:
        inspection.Risk_Score = payload.risk_score
    if payload.completed_at is not None:
        inspection.Completed_At = payload.completed_at
    if payload.manager_approved is not None:
        inspection.Manager_Approved = payload.manager_approved
    if payload.manager_approved_at is not None:
        inspection.Manager_Approved_At = payload.manager_approved_at
    if payload.manager_remarks is not None:
        inspection.Manager_Remarks = payload.manager_remarks

    db.commit()
    db.refresh(inspection)
    return inspection


@router.post("/{inspection_id}/complete", response_model=schemas.InspectionRead)
def complete_inspection(inspection_id: int, db: Session = Depends(get_db)):
    inspection = db.query(models.Inspections).filter(models.Inspections.Id_Inspections == inspection_id).first()
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")

    # Recalculate risk score based on current items
    items = db.query(models.InspectionItems).filter(models.InspectionItems.inspection_id == inspection_id).all()
    inspection.Risk_Score = calculate_risk_score(items, db)
    inspection.Completed_At = datetime.utcnow()
    inspection.Status = inspection.Status or 'Completed'

    # Generate mock AI summary and PDF path
    ai_summary = f"Inspection {inspection_id} completed with risk score {inspection.Risk_Score:.2f}."
    pdf_path = f"/reports/inspection_{inspection_id}.pdf"

    # Upsert report
    report = db.query(models.Reports).filter(models.Reports.inspection_id == inspection_id).first()
    if not report:
        report = models.Reports(inspection_id=inspection_id, pdf_path=pdf_path)
        db.add(report)
    else:
        report.pdf_path = pdf_path

    db.commit()
    db.refresh(inspection)
    return inspection


@router.post("/{inspection_id}/evidence", response_model=schemas.EvidenceRead, status_code=status.HTTP_201_CREATED)
def upload_evidence(inspection_id: int, file: UploadFile = File(...), file_type: Optional[str] = Form(None), db: Session = Depends(get_db)):
    # In a real app, save file to storage and set file_path accordingly
    file_path = f"/uploads/inspections/{inspection_id}/{file.filename}"

    # ensure inspection exists
    exists = db.query(models.Inspections).filter(models.Inspections.Id_Inspections == inspection_id).first()
    if not exists:
        raise HTTPException(status_code=404, detail="Inspection not found")

    evidence = models.Evidence(
        inspection_id=inspection_id,
        file_path=file_path,
        file_type=file_type or file.content_type,
    )
    db.add(evidence)
    db.commit()
    db.refresh(evidence)
    return evidence


@router.post("/managers/{manager_id}/approvals", response_model=schemas.InspectionRead)
def manager_approval(manager_id: int, inspection_id: int = Form(...), approve: bool = Form(...), remarks: Optional[str] = Form(None), db: Session = Depends(get_db)):
    # Validate manager exists
    manager = db.query(models.Managers).filter(models.Managers.Id_Manager == manager_id).first()
    if not manager:
        raise HTTPException(status_code=404, detail="Manager not found")

    inspection = db.query(models.Inspections).filter(models.Inspections.Id_Inspections == inspection_id).first()
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")

    inspection.Manager_Approved = bool(approve)
    inspection.Manager_Approved_At = datetime.utcnow()
    inspection.Manager_Remarks = remarks

    db.commit()
    db.refresh(inspection)
    return inspection

