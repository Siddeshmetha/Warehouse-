from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, extract, and_
from datetime import datetime, timedelta
from typing import List, Dict, Any
from database import SessionLocal
import models, schemas

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/inspections/summary", response_model=Dict[str, Any])
def get_inspection_summary(db: Session = Depends(get_db)):
    """Get inspection analytics summary data"""
    
    # Total inspections count
    total_inspections = db.query(models.Inspections).count()
    
    # Approved vs Pending
    approved_count = db.query(models.Inspections).filter(
        models.Inspections.Manager_Approved == True
    ).count()
    
    pending_count = db.query(models.Inspections).filter(
        models.Inspections.Manager_Approved == False
    ).count()
    
    # Average risk score
    avg_risk_score = db.query(func.avg(models.Inspections.Risk_Score)).scalar() or 0
    
    # Inspections per month (last 12 months)
    twelve_months_ago = datetime.now() - timedelta(days=365)
    monthly_data = db.query(
        extract('year', models.Inspections.Created_At).label('year'),
        extract('month', models.Inspections.Created_At).label('month'),
        func.count(models.Inspections.Id_Inspections).label('count')
    ).filter(
        models.Inspections.Created_At >= twelve_months_ago
    ).group_by(
        extract('year', models.Inspections.Created_At),
        extract('month', models.Inspections.Created_At)
    ).order_by('year', 'month').all()
    
    # Pass/Fail/NA counts
    status_counts = db.query(
        models.InspectionItems.status,
        func.count(models.InspectionItems.id).label('count')
    ).group_by(models.InspectionItems.status).all()
    
    # Risk score trends (monthly average)
    risk_trends = db.query(
        extract('year', models.Inspections.Created_At).label('year'),
        extract('month', models.Inspections.Created_At).label('month'),
        func.avg(models.Inspections.Risk_Score).label('avg_risk')
    ).filter(
        models.Inspections.Created_At >= twelve_months_ago
    ).group_by(
        extract('year', models.Inspections.Created_At),
        extract('month', models.Inspections.Created_At)
    ).order_by('year', 'month').all()
    
    return {
        "summary": {
            "total_inspections": total_inspections,
            "approved_count": approved_count,
            "pending_count": pending_count,
            "avg_risk_score": round(float(avg_risk_score), 2)
        },
        "monthly_inspections": [
            {
                "month": f"{int(row.year)}-{int(row.month):02d}",
                "count": row.count
            } for row in monthly_data
        ],
        "status_distribution": {
            row.status: row.count for row in status_counts
        },
        "risk_trends": [
            {
                "month": f"{int(row.year)}-{int(row.month):02d}",
                "avg_risk": round(float(row.avg_risk or 0), 2)
            } for row in risk_trends
        ]
    }

@router.get("/inspections/warehouse/{warehouse_id}", response_model=Dict[str, Any])
def get_warehouse_analytics(warehouse_id: int, db: Session = Depends(get_db)):
    """Get analytics for a specific warehouse"""
    
    # Filter by warehouse
    warehouse_filter = models.Inspections.Warehouse_Id == warehouse_id
    
    # Total inspections for this warehouse
    total_inspections = db.query(models.Inspections).filter(warehouse_filter).count()
    
    # Approved vs Pending for this warehouse
    approved_count = db.query(models.Inspections).filter(
        and_(warehouse_filter, models.Inspections.Manager_Approved == True)
    ).count()
    
    pending_count = db.query(models.Inspections).filter(
        and_(warehouse_filter, models.Inspections.Manager_Approved == False)
    ).count()
    
    # Average risk score for this warehouse
    avg_risk_score = db.query(func.avg(models.Inspections.Risk_Score)).filter(
        warehouse_filter
    ).scalar() or 0
    
    return {
        "warehouse_id": warehouse_id,
        "summary": {
            "total_inspections": total_inspections,
            "approved_count": approved_count,
            "pending_count": pending_count,
            "avg_risk_score": round(float(avg_risk_score), 2)
        }
    }
