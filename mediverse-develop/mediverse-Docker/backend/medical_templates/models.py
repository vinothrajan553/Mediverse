from sqlalchemy import  Column, Integer,Text
from sqlalchemy.orm import declarative_base, relationship
from user_management.base import Base

class Template(Base):
    __tablename__ = "templates"
    __table_args__ = {"extend_existing": True}  # ✅ Allow redefinition

    id = Column(Integer, primary_key=True, index=True)
    template_text = Column(Text, nullable=False)



