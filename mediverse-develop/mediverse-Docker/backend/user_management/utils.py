from sqlalchemy import  Column, String
from sqlalchemy.orm import declarative_base, relationship

from sqlalchemy.ext.declarative import declarative_base


Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    user_id = Column(String, primary_key=True, index=True)  # ✅ Primary key
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    prompts = relationship("UserPrompts", back_populates="user")

    __table_args__ = {"extend_existing": True}