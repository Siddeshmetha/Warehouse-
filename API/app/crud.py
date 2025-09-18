from sqlalchemy.orm import Session
import models, schemas
import json

def authenticate_user(db: Session, EmailId: str, Password: str):
    return db.query(models.Users).filter(
        models.Users.EmailId == EmailId,
        models.Users.Password == Password
    ).first()

def create_user(db: Session, users: schemas.UserCreate):
    db_user = models.User(**users.dict())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_users(db: Session):
    return db.query(models.User).all()

def create_warehouse(db: Session, warehouse: schemas.WarehouseCreate):
    db_w = models.Warehouse(**warehouse.dict())
    db.add(db_w)
    db.commit()
    db.refresh(db_w)
    return db_w

def get_warehouses(db: Session):
    return db.query(models.Warehouse).all()

def create_inspection(db: Session, ins: schemas.InspectionCreate):
    db_ins = models.Inspection(
        warehouse_id=ins.warehouse_id,
        inspector_id=ins.inspector_id,
        manager_id=ins.manager_id,
        data=json.dumps(ins.data)
    )
    db.add(db_ins)
    db.commit()
    db.refresh(db_ins)
    return db_ins

def get_inspections(db: Session):
    return db.query(models.Inspection).all()
