from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class MeasurementCreate(BaseModel):
    person_id: int = Field(..., description="ID of existing person")
    weight: float = Field(..., gt=0, le=500, description="Weight in kg")
    height: float = Field(..., gt=0, le=300, description="Height in cm")
    waist: float = Field(..., gt=0, le=300, description="Waist circumference in cm")


class BMIResult(BaseModel):
    bmi: float
    bmi_category: str
    interpretation: str


class MeasurementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    person_id: int
    weight: float
    height: float
    waist: float
    bmi: float
    bmi_category: str
    created_at: datetime


class MeasurementWithBMI(MeasurementResponse):
    """Measurement response including BMI interpretation text."""
    interpretation: str


class PaginatedMeasurements(BaseModel):
    total: int
    page: int
    size: int
    results: list[MeasurementResponse]
