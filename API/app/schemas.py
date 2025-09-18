from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# Base schemas
class UserBase(BaseModel):
    username: str
    full_name: Optional[str]
    role: str
    email: Optional[str]

class UserCreate(UserBase):
    pass

class UserRead(UserBase):
    id: int
    active: bool
    class Config:
        from_attributes = True

class WarehouseCreate(BaseModel):
    name: str
    location: Optional[str]
    code: Optional[str]

class WarehouseRead(WarehouseCreate):
    id: int
    class Config:
        from_attributes = True

class MapCreate(BaseModel):
    user_id: int
    warehouse_id: int
    manager_id: Optional[int]

class MapRead(MapCreate):
    id: int
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    EmailId: str
    Password: str

class LoginResponse(BaseModel):
    id: int
    UserName: str
    Role: str
    EmailId: str
    message: str
    class Config:
        from_attributes = True

# Checklist schemas
class ChecklistBase(BaseModel):
    name: str

class ChecklistItemBase(BaseModel):
    description: str
    risk_weight: float

class ChecklistItemCreate(ChecklistItemBase):
    checklist_id: int

class ChecklistItemRead(ChecklistItemBase):
    id: int
    class Config:
        from_attributes = True

class ChecklistCreate(ChecklistBase):
    created_by: Optional[int] = None
    items: Optional[List[ChecklistItemCreate]] = []

class ChecklistRead(ChecklistBase):
    id: int
    created_by: Optional[int]
    created_at: Optional[datetime]
    items: List[ChecklistItemRead] = []
    class Config:
        from_attributes = True

# Inspection schemas
class InspectionBase(BaseModel):
    warehouse_id: int
    inspector_id: int
    manager_id: int
    status: Optional[str] = None
    remarks: Optional[str] = None

class InspectionItemCreate(BaseModel):
    checklist_item_id: int
    status: str = "na"  # 'pass', 'fail', 'na'
    notes: Optional[str] = None

class InspectionItemRead(BaseModel):
    id: int
    checklist_item_id: int
    status: str
    notes: Optional[str]
    class Config:
        from_attributes = True

class InspectionCreate(InspectionBase):
    checklist_id: Optional[int] = None
    data: Optional[str] = None
    items: Optional[List[InspectionItemCreate]] = []

class InspectionRead(InspectionBase):
    id: int
    created_at: Optional[datetime]
    data: Optional[str]
    risk_score: float
    completed_at: Optional[datetime]
    manager_approved: bool
    manager_approved_at: Optional[datetime]
    manager_remarks: Optional[str]
    inspection_items: List[InspectionItemRead] = []
    evidence: List['EvidenceRead'] = []
    report: Optional['ReportRead'] = None
    class Config:
        from_attributes = True

# Evidence schemas
class EvidenceCreate(BaseModel):
    file_path: str
    file_type: Optional[str] = None

class EvidenceRead(BaseModel):
    id: int
    inspection_id: int
    file_path: str
    file_type: Optional[str]
    uploaded_at: Optional[datetime]
    class Config:
        from_attributes = True

# Report schemas
class ReportRead(BaseModel):
    id: int
    inspection_id: int
    pdf_path: Optional[str]
    created_at: Optional[datetime]
    class Config:
        from_attributes = True

# Update schemas
class ChecklistUpdate(BaseModel):
    name: Optional[str] = None
    created_by: Optional[int] = None

class ChecklistItemUpdate(BaseModel):
    description: Optional[str] = None
    risk_weight: Optional[float] = None

class InspectionUpdate(BaseModel):
    data: Optional[str] = None
    status: Optional[str] = None
    remarks: Optional[str] = None
    risk_score: Optional[float] = None
    completed_at: Optional[datetime] = None
    manager_approved: Optional[bool] = None
    manager_approved_at: Optional[datetime] = None
    manager_remarks: Optional[str] = None

class InspectionItemUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None

class EvidenceUpdate(BaseModel):
    file_path: Optional[str] = None
    file_type: Optional[str] = None

class ReportUpdate(BaseModel):
    pdf_path: Optional[str] = None

# Bulk operations
class InspectionBulkCreate(BaseModel):
    inspections: List[InspectionCreate]

class InspectionItemBulkCreate(BaseModel):
    inspection_items: List[InspectionItemCreate]

# Forward references for circular dependencies
InspectionRead.model_rebuild()