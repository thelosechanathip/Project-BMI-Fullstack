"""
Measurement Repository — DB queries for Measurement model.
"""

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.measurement_model import Measurement


class MeasurementRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, measurement_data: dict) -> Measurement:
        """Persist a new Measurement row."""
        measurement = Measurement(**measurement_data)
        self.db.add(measurement)
        await self.db.flush()
        await self.db.refresh(measurement)
        return measurement

    async def get_by_person_id(
        self,
        person_id: int,
        page: int = 1,
        size: int = 20,
    ) -> tuple[list[Measurement], int]:
        """Return paginated history for a person, newest first."""
        count_stmt = select(func.count(Measurement.id)).where(
            Measurement.person_id == person_id
        )
        total = (await self.db.execute(count_stmt)).scalar_one()

        stmt = (
            select(Measurement)
            .where(Measurement.person_id == person_id)
            .order_by(Measurement.created_at.desc())
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await self.db.execute(stmt)
        measurements = list(result.scalars().all())
        return measurements, total

    async def get_latest_by_person(self, person_id: int) -> Measurement | None:
        """Get the most recent measurement for a person."""
        stmt = (
            select(Measurement)
            .where(Measurement.person_id == person_id)
            .order_by(Measurement.created_at.desc())
            .limit(1)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()
