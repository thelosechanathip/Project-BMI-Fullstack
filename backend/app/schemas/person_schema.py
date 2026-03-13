from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class AddressCreate(BaseModel):
    house_number: Optional[str] = Field(None, max_length=50, examples=["123/4"])
    village: Optional[str] = Field(None, max_length=200, examples=["หมู่ 5"])
    subdistrict: Optional[str] = Field(None, max_length=200, examples=["ตำบล"])
    district: Optional[str] = Field(None, max_length=200, examples=["อำเภอ"])
    province: Optional[str] = Field(None, max_length=200, examples=["จังหวัด"])


class AddressResponse(AddressCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    person_id: int


# ─── Measurement (embedded in PersonCreate for Case 1) ────────────────────────

class MeasurementInPersonCreate(BaseModel):
    weight: float = Field(..., gt=0, le=500, description="Weight in kg")
    height: float = Field(..., gt=0, le=300, description="Height in cm")
    waist: float = Field(..., gt=0, le=300, description="Waist circumference in cm")


# ─── Person ───────────────────────────────────────────────────────────────────

class PersonCreate(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    age: int = Field(..., ge=0, le=150)
    gender: str = Field(..., pattern="^(MALE|FEMALE|OTHER)$")
    underlying_disease: Optional[str] = Field(None, max_length=1000)
    affiliation: Optional[str] = Field(None, max_length=200, description="e.g. รพ., รพสต.")
    address: AddressCreate
    measurement: MeasurementInPersonCreate


class PersonUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    age: Optional[int] = Field(None, ge=0, le=150)
    gender: Optional[str] = Field(None, pattern="^(MALE|FEMALE|OTHER)$")
    underlying_disease: Optional[str] = None
    affiliation: Optional[str] = None


class PersonSummary(BaseModel):
    """Lightweight person info for search results / lists."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    first_name: str
    last_name: str
    age: int
    gender: str
    affiliation: Optional[str]
    created_at: datetime


class PersonResponse(PersonSummary):
    """Full person detail including address and measurements."""
    model_config = ConfigDict(from_attributes=True)

    underlying_disease: Optional[str]
    address: Optional[AddressResponse]


class PaginatedPersons(BaseModel):
    total: int
    page: int
    size: int
    results: list[PersonSummary]
