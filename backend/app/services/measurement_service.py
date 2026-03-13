"""
Measurement Service — orchestrates Case 2 (add measurement to existing person).
"""

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.person_repository import PersonRepository
from app.repositories.measurement_repository import MeasurementRepository
from app.services.bmi_service import calculate_bmi
from app.schemas.measurement_schema import (
    MeasurementCreate,
    MeasurementWithBMI,
    MeasurementResponse,
    PaginatedMeasurements,
)


class MeasurementService:
    def __init__(self, db: AsyncSession):
        self.person_repo = PersonRepository(db)
        self.measurement_repo = MeasurementRepository(db)

    async def add_measurement(self, data: MeasurementCreate) -> MeasurementWithBMI:
        """
        Case 2: Add a new measurement record for an EXISTING person.
        Validates person existence, calculates BMI, and persists.
        """
        # 1. Verify person exists
        if not await self.person_repo.exists(data.person_id):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Person with id {data.person_id} not found",
            )

        # 2. Calculate BMI
        bmi_result = calculate_bmi(data.weight, data.height)

        # 3. Persist measurement
        measurement = await self.measurement_repo.create({
            "person_id": data.person_id,
            "weight": data.weight,
            "height": data.height,
            "waist": data.waist,
            "bmi": bmi_result.bmi,
            "bmi_category": bmi_result.bmi_category,
        })

        return MeasurementWithBMI(
            id=measurement.id,
            person_id=measurement.person_id,
            weight=measurement.weight,
            height=measurement.height,
            waist=measurement.waist,
            bmi=bmi_result.bmi,
            bmi_category=bmi_result.bmi_category,
            interpretation=bmi_result.interpretation,
            created_at=measurement.created_at,
        )

    async def get_person_history(
        self,
        person_id: int,
        page: int = 1,
        size: int = 20,
    ) -> PaginatedMeasurements:
        """Return paginated measurement history for a person."""
        if not await self.person_repo.exists(person_id):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Person with id {person_id} not found",
            )

        measurements, total = await self.measurement_repo.get_by_person_id(
            person_id, page, size
        )
        return PaginatedMeasurements(
            total=total,
            page=page,
            size=size,
            results=[MeasurementResponse.model_validate(m) for m in measurements],
        )
