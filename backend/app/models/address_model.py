from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.database.base import Base


class Address(Base):
    """
    Stores the residential address of a Person.
    1-to-1 with Person.
    """
    __tablename__ = "address"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    person_id = Column(Integer, ForeignKey("person.id", ondelete="CASCADE"), unique=True, nullable=False)
    house_number = Column(String(50), nullable=True)
    village = Column(String(200), nullable=True)
    subdistrict = Column(String(200), nullable=True)
    district = Column(String(200), nullable=True)
    province = Column(String(200), nullable=True)

    # Relationships
    person = relationship("Person", back_populates="address")
