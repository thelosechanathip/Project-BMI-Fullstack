"""
Person API Routes — v1
Handles Case 1 (register new person) and person lookup.
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.schemas.person_schema import PersonCreate, PersonResponse, PaginatedPersons
from app.schemas.measurement_schema import MeasurementWithBMI
from app.services.person_service import PersonService
from pydantic import BaseModel


router = APIRouter(prefix="/persons", tags=["Persons"])


class RegisterPersonResponse(BaseModel):
    person: PersonResponse
    measurement: MeasurementWithBMI
    message: str = "Person registered successfully"


@router.post(
    "/",
    response_model=RegisterPersonResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new person (Case 1)",
    description=(
        "Register a brand-new service recipient with personal info, address, "
        "and first body measurement. BMI is automatically calculated and saved."
    ),
)
async def register_person(
    data: PersonCreate,
    db: AsyncSession = Depends(get_db),
):
    service = PersonService(db)
    person, measurement = await service.register_new_person(data)
    return RegisterPersonResponse(person=person, measurement=measurement)


@router.get(
    "/search",
    response_model=PaginatedPersons,
    summary="Search persons by name",
)
async def search_persons(
    name: str = Query(..., min_length=1, description="First or last name to search"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = PersonService(db)
    return await service.search_persons(name, page, size)


@router.get(
    "/",
    response_model=PaginatedPersons,
    summary="List all persons (paginated)",
)
async def list_persons(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    service = PersonService(db)
    return await service.get_all_persons(page, size)


@router.get(
    "/{person_id}",
    response_model=PersonResponse,
    summary="Get person detail with full address",
)
async def get_person(
    person_id: int,
    db: AsyncSession = Depends(get_db),
):
    service = PersonService(db)
    return await service.get_person_detail(person_id)
