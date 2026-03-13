import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Enum, Text, DateTime, func
from sqlalchemy.orm import relationship

from app.database.base import Base


class GenderEnum(str, enum.Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"


class Person(Base):
    """
    Represents a service recipient (patient) in the health facility.
    Has a 1-to-1 relationship with Address and 1-to-N with Measurement.
    """
    __tablename__ = "person"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    first_name = Column(String(100), nullable=False, index=True)
    last_name = Column(String(100), nullable=False, index=True)
    age = Column(Integer, nullable=False)
    gender = Column(Enum(GenderEnum), nullable=False)
    underlying_disease = Column(Text, nullable=True)
    affiliation = Column(String(200), nullable=True)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)

    # Relationships
    address = relationship("Address", back_populates="person", uselist=False, cascade="all, delete-orphan")
    measurements = relationship("Measurement", back_populates="person", cascade="all, delete-orphan", order_by="Measurement.created_at.desc()")
