"""
Person Repository — all DB queries for Person and Address models.
Uses async SQLAlchemy 2.0 select() API.
"""

from typing import Optional
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.person_model import Person
from app.models.address_model import Address


class PersonRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, person_data: dict) -> Person:
        """Persist a new Person row and return the instance with PK."""
        person = Person(**person_data)
        self.db.add(person)
        await self.db.flush()  # get PK without committing
        await self.db.refresh(person)
        return person

    async def create_address(self, address_data: dict) -> Address:
        """Persist a new Address row linked to a Person."""
        address = Address(**address_data)
        self.db.add(address)
        await self.db.flush()
        await self.db.refresh(address)
        return address

    async def get_by_id(self, person_id: int) -> Optional[Person]:
        """Fetch a Person with eager-loaded address and measurements."""
        stmt = (
            select(Person)
            .options(
                selectinload(Person.address),
                selectinload(Person.measurements),
            )
            .where(Person.id == person_id)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def search_by_name(
        self,
        name: str,
        page: int = 1,
        size: int = 20,
    ) -> tuple[list[Person], int]:
        """
        Full-text LIKE search on first_name OR last_name.
        Returns (results, total_count) for pagination.
        """
        pattern = f"%{name}%"
        base_filter = or_(
            Person.first_name.ilike(pattern),
            Person.last_name.ilike(pattern),
        )

        # total count
        count_stmt = select(func.count(Person.id)).where(base_filter)
        total = (await self.db.execute(count_stmt)).scalar_one()

        # paginated results
        stmt = (
            select(Person)
            .options(selectinload(Person.address))
            .where(base_filter)
            .order_by(Person.created_at.desc())
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await self.db.execute(stmt)
        persons = list(result.scalars().all())
        return persons, total

    async def get_all(self, page: int = 1, size: int = 20) -> tuple[list[Person], int]:
        """Paginated list of all persons."""
        count_stmt = select(func.count(Person.id))
        total = (await self.db.execute(count_stmt)).scalar_one()

        stmt = (
            select(Person)
            .options(selectinload(Person.address))
            .order_by(Person.created_at.desc())
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await self.db.execute(stmt)
        persons = list(result.scalars().all())
        return persons, total

    async def exists(self, person_id: int) -> bool:
        stmt = select(func.count(Person.id)).where(Person.id == person_id)
        count = (await self.db.execute(stmt)).scalar_one()
        return count > 0
