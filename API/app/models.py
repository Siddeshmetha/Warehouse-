from typing import Optional
import datetime

from sqlalchemy import (
    ForeignKeyConstraint,
    Index,
    Integer,
    String,
    TIMESTAMP,
    DateTime,
    Float,
    Boolean,
    Text,
    Enum,
    text,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from fastapi import FastAPI



class Base(DeclarativeBase):
    pass


class Users(Base):
    __tablename__ = 'users'

    idusers: Mapped[int] = mapped_column(Integer, primary_key=True)
    UserName: Mapped[Optional[str]] = mapped_column(String(45))
    Full_Name: Mapped[Optional[str]] = mapped_column(String(45))
    Role: Mapped[Optional[str]] = mapped_column(String(45))
    EmailId: Mapped[Optional[str]] = mapped_column(String(45))
    Password: Mapped[Optional[str]] = mapped_column(String(45))
    Is_Active: Mapped[Optional[int]] = mapped_column(Integer, server_default=text("'1'"))

    managers: Mapped[list['Managers']] = relationship('Managers', back_populates='users')
    inspections: Mapped[list['Inspections']] = relationship('Inspections', back_populates='users')
    user_warehouse_map: Mapped[list['UserWarehouseMap']] = relationship('UserWarehouseMap', back_populates='User')


class Warehouses(Base):
    __tablename__ = 'warehouses'

    Id_Warehouse: Mapped[int] = mapped_column(Integer, primary_key=True)
    Warehouse_Name: Mapped[Optional[str]] = mapped_column(String(45))
    Location: Mapped[Optional[str]] = mapped_column(String(45))
    Code: Mapped[Optional[str]] = mapped_column(String(45))

    inspections: Mapped[list['Inspections']] = relationship('Inspections', back_populates='warehouses')
    user_warehouse_map: Mapped[list['UserWarehouseMap']] = relationship('UserWarehouseMap', back_populates='Warehouse')


class Managers(Base):
    __tablename__ = 'managers'
    __table_args__ = (
        ForeignKeyConstraint(['User_Id'], ['users.idusers'], name='fk_userId_Users'),
        Index('fk_userId_Users_idx', 'User_Id')
    )

    Id_Manager: Mapped[int] = mapped_column(Integer, primary_key=True)
    User_Id: Mapped[int] = mapped_column(Integer, nullable=False)
    Department: Mapped[Optional[str]] = mapped_column(String(45))

    users: Mapped['Users'] = relationship('Users', back_populates='managers')
    inspections: Mapped[list['Inspections']] = relationship('Inspections', back_populates='managers')
    user_warehouse_map: Mapped[list['UserWarehouseMap']] = relationship('UserWarehouseMap', back_populates='Manager')


class Inspections(Base):
    __tablename__ = 'inspections'
    __table_args__ = (
        ForeignKeyConstraint(['Inspector_Id'], ['users.idusers'], name='fk_inspectorId_IdUser'),
        ForeignKeyConstraint(['Manager_Id'], ['managers.Id_Manager'], name='fk_managerId'),
        ForeignKeyConstraint(['Warehouse_Id'], ['warehouses.Id_Warehouse'], name='fk_warehouseId_Idwarehouse'),
        Index('fk_inspectorId_IdUser_idx', 'Inspector_Id'),
        Index('fk_managerId_IdManager_idx', 'Manager_Id'),
        Index('fk_warehouseId_Idwarehouse_idx', 'Warehouse_Id')
    )

    Id_Inspections: Mapped[int] = mapped_column(Integer, primary_key=True)
    Warehouse_Id: Mapped[int] = mapped_column(Integer, nullable=False)
    Inspector_Id: Mapped[int] = mapped_column(Integer, nullable=False)
    Manager_Id: Mapped[int] = mapped_column(Integer, nullable=False)
    Created_At: Mapped[Optional[datetime.datetime]] = mapped_column(TIMESTAMP, server_default=text('CURRENT_TIMESTAMP'))
    Data: Mapped[Optional[str]] = mapped_column(String(9000))
    Status: Mapped[Optional[str]] = mapped_column(String(45))
    Remarks: Mapped[Optional[str]] = mapped_column(String(45))
    # New fields
    Risk_Score: Mapped[float] = mapped_column(Float, server_default=text("0"))
    Completed_At: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, nullable=True)
    Manager_Approved: Mapped[bool] = mapped_column(Boolean, server_default=text("0"))
    Manager_Approved_At: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime, nullable=True)
    Manager_Remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    users: Mapped['Users'] = relationship('Users', back_populates='inspections')
    managers: Mapped['Managers'] = relationship('Managers', back_populates='inspections')
    warehouses: Mapped['Warehouses'] = relationship('Warehouses', back_populates='inspections')

    # relationships to newly added tables
    inspection_items: Mapped[list['InspectionItems']] = relationship('InspectionItems', back_populates='inspection')
    evidence: Mapped[list['Evidence']] = relationship('Evidence', back_populates='inspection')
    report: Mapped[Optional['Reports']] = relationship('Reports', back_populates='inspection', uselist=False)


class UserWarehouseMap(Base):
    __tablename__ = 'user_warehouse_map'
    __table_args__ = (
        ForeignKeyConstraint(['Manager_id'], ['managers.Id_Manager'], name='fk_managerId_IdManager'),
        ForeignKeyConstraint(['User_id'], ['users.idusers'], name='fk_userid_IdUser'),
        ForeignKeyConstraint(['Warehouse_id'], ['warehouses.Id_Warehouse'], name='fk_warehouse_id'),
        Index('fk_managerId_IdManager_idx', 'Manager_id'),
        Index('fk_userid_IdUser_idx', 'User_id'),
        Index('fk_warehouse_id_idx', 'Warehouse_id')
    )

    Id_User_Warehouse_Map: Mapped[int] = mapped_column(Integer, primary_key=True)
    User_id: Mapped[int] = mapped_column(Integer, nullable=False)
    Warehouse_id: Mapped[int] = mapped_column(Integer, nullable=False)
    Manager_id: Mapped[int] = mapped_column(Integer, nullable=False)

    Manager: Mapped['Managers'] = relationship('Managers', back_populates='user_warehouse_map')
    User: Mapped['Users'] = relationship('Users', back_populates='user_warehouse_map')
    Warehouse: Mapped['Warehouses'] = relationship('Warehouses', back_populates='user_warehouse_map')


# New tables

class Checklists(Base):
    __tablename__ = 'checklists'

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    created_by: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(
        TIMESTAMP, server_default=text('CURRENT_TIMESTAMP')
    )

    items: Mapped[list['ChecklistItems']] = relationship('ChecklistItems', back_populates='checklist')


class ChecklistItems(Base):
    __tablename__ = 'checklist_items'
    __table_args__ = (
        ForeignKeyConstraint(['checklist_id'], ['checklists.id'], name='fk_checklist_items_checklist'),
        Index('idx_checklist_items_checklist_id', 'checklist_id'),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    checklist_id: Mapped[int] = mapped_column(Integer, nullable=False)
    description: Mapped[str] = mapped_column(String(1000), nullable=False)
    risk_weight: Mapped[float] = mapped_column(Float, nullable=False)

    checklist: Mapped['Checklists'] = relationship('Checklists', back_populates='items')
    inspection_items: Mapped[list['InspectionItems']] = relationship('InspectionItems', back_populates='checklist_item')


class InspectionItems(Base):
    __tablename__ = 'inspection_items'
    __table_args__ = (
        ForeignKeyConstraint(['inspection_id'], ['inspections.Id_Inspections'], name='fk_inspection_items_inspection'),
        ForeignKeyConstraint(['checklist_item_id'], ['checklist_items.id'], name='fk_inspection_items_checklist_item'),
        Index('idx_inspection_items_inspection_id', 'inspection_id'),
        Index('idx_inspection_items_checklist_item_id', 'checklist_item_id'),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    inspection_id: Mapped[int] = mapped_column(Integer, nullable=False)
    checklist_item_id: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(
        Enum('pass', 'fail', 'na', name='inspection_item_status'),
        nullable=False,
        server_default='na',
    )
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    inspection: Mapped['Inspections'] = relationship('Inspections', back_populates='inspection_items')
    checklist_item: Mapped['ChecklistItems'] = relationship('ChecklistItems', back_populates='inspection_items')


class Evidence(Base):
    __tablename__ = 'evidence'
    __table_args__ = (
        ForeignKeyConstraint(['inspection_id'], ['inspections.Id_Inspections'], name='fk_evidence_inspection'),
        Index('idx_evidence_inspection_id', 'inspection_id'),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    inspection_id: Mapped[int] = mapped_column(Integer, nullable=False)
    file_path: Mapped[str] = mapped_column(String(1000), nullable=False)
    file_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    uploaded_at: Mapped[Optional[datetime.datetime]] = mapped_column(
        TIMESTAMP, server_default=text('CURRENT_TIMESTAMP')
    )

    inspection: Mapped['Inspections'] = relationship('Inspections', back_populates='evidence')


class Reports(Base):
    __tablename__ = 'reports'
    __table_args__ = (
        ForeignKeyConstraint(['inspection_id'], ['inspections.Id_Inspections'], name='fk_reports_inspection'),
        Index('uq_reports_inspection_id', 'inspection_id', unique=True),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    inspection_id: Mapped[int] = mapped_column(Integer, nullable=False)
    pdf_path: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(
        TIMESTAMP, server_default=text('CURRENT_TIMESTAMP')
    )

    inspection: Mapped['Inspections'] = relationship('Inspections', back_populates='report')
