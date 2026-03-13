from sqlalchemy import Column, Integer, Float, String, ForeignKey, DateTime, func
from sqlalchemy.orm import relationship

from app.database.base import Base


class Measurement(Base):
    """
    Stores each body measurement visit for a Person.
    Includes auto-calculated BMI and its category.
    N-to-1 with Person.
    """
    __tablename__ = "measurement"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    person_id = Column(Integer, ForeignKey("person.id", ondelete="CASCADE"), nullable=False, index=True)
    weight = Column(Float, nullable=False, comment="kg")
    height = Column(Float, nullable=False, comment="cm")
    waist = Column(Float, nullable=False, comment="cm")
    bmi = Column(Float, nullable=False)
    bmi_category = Column(String(50), nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)

    # Relationships
    person = relationship("Person", back_populates="measurements")
