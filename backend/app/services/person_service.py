"""
Person Service — orchestrates Case 1 (new person registration).
Coordinates PersonRepository, MeasurementRepository, and BMI Service.
"""

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.person_repository import PersonRepository
from app.repositories.measurement_repository import MeasurementRepository
from app.services.bmi_service import calculate_bmi
from app.schemas.person_schema import PersonCreate, PersonResponse, PersonSummary, PaginatedPersons
from app.schemas.measurement_schema import MeasurementWithBMI


class PersonService:
    def __init__(self, db: AsyncSession):
        self.person_repo = PersonRepository(db)
        self.measurement_repo = MeasurementRepository(db)

    async def register_new_person(self, data: PersonCreate) -> tuple[PersonResponse, MeasurementWithBMI]:
        """
        Case 1: Register a brand-new person with their first measurement.
        Returns the created person and the BMI result.
        """
        # 1. Calculate BMI first (fail fast before any DB writes)
        bmi_result = calculate_bmi(data.measurement.weight, data.measurement.height)

        # 2. Persist Person
        person = await self.person_repo.create({
            "first_name": data.first_name,
            "last_name": data.last_name,
            "age": data.age,
            "gender": data.gender,
            "underlying_disease": data.underlying_disease,
            "affiliation": data.affiliation,
        })

        # 3. Persist Address
        await self.person_repo.create_address({
            "person_id": person.id,
            **data.address.model_dump(),
        })

        # 4. Persist Measurement with calculated BMI
        measurement = await self.measurement_repo.create({
            "person_id": person.id,
            "weight": data.measurement.weight,
            "height": data.measurement.height,
            "waist": data.measurement.waist,
            "bmi": bmi_result.bmi,
            "bmi_category": bmi_result.bmi_category,
        })

        # 5. Re-fetch person with relationships for response
        full_person = await self.person_repo.get_by_id(person.id)

        person_response = PersonResponse.model_validate(full_person)
        measurement_response = MeasurementWithBMI(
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

        return person_response, measurement_response

    async def search_persons(
        self, name: str, page: int = 1, size: int = 20
    ) -> PaginatedPersons:
        persons, total = await self.person_repo.search_by_name(name, page, size)
        return PaginatedPersons(
            total=total,
            page=page,
            size=size,
            results=[PersonSummary.model_validate(p) for p in persons],
        )

    async def get_all_persons(self, page: int = 1, size: int = 20) -> PaginatedPersons:
        persons, total = await self.person_repo.get_all(page, size)
        return PaginatedPersons(
            total=total,
            page=page,
            size=size,
            results=[PersonSummary.model_validate(p) for p in persons],
        )

    async def get_person_detail(self, person_id: int) -> PersonResponse:
        person = await self.person_repo.get_by_id(person_id)
        if not person:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Person with id {person_id} not found",
            )
        return PersonResponse.model_validate(person)
