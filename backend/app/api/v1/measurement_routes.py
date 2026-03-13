"""
Measurement API Routes — v1
Handles Case 2 (add measurement to existing person) and history.
"""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.schemas.measurement_schema import (
    MeasurementCreate,
    MeasurementWithBMI,
    PaginatedMeasurements,
)
from app.services.measurement_service import MeasurementService

router = APIRouter(prefix="/measurements", tags=["Measurements"])


@router.post(
    "/",
    response_model=MeasurementWithBMI,
    status_code=status.HTTP_201_CREATED,
    summary="Add measurement for existing person (Case 2)",
    description=(
        "Record a new body measurement for an already-registered person. "
        "BMI is automatically calculated and stored."
    ),
)
async def add_measurement(
    data: MeasurementCreate,
    db: AsyncSession = Depends(get_db),
):
    service = MeasurementService(db)
    return await service.add_measurement(data)


@router.get(
    "/{person_id}",
    response_model=PaginatedMeasurements,
    summary="Get measurement history for a person",
)
async def get_measurement_history(
    person_id: int,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = MeasurementService(db)
    return await service.get_person_history(person_id, page, size)
