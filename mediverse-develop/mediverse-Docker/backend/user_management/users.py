from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.responses import JSONResponse
import uuid
from pydantic import BaseModel, EmailStr
from .models import get_db, User, get_password_hash, create_access_token 

router = APIRouter()



class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

@router.post("/register")
def register(form_data: UserCreate, db: Session = Depends(get_db)):
    print("Received form data:", form_data.dict())
    try:
        username = form_data.username
        email = form_data.email
        password = form_data.password

        if not username or not email or not password:
            raise HTTPException(status_code=400, detail="All fields are required!")

        existing_user = db.query(User).filter(
            (User.username == username) | (User.email == email)
        ).first()

        if existing_user:
            raise HTTPException(status_code=400, detail="Username or email already exists!")

        hashed_password = get_password_hash(password)
        user_id = str(uuid.uuid4())

        new_user = User(user_id=user_id, username=username, email=email, password_hash=hashed_password)
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        access_token = create_access_token(data={"sub": user_id, "username": username})
        response = JSONResponse(content={"access_token": access_token, "token_type": "bearer"})
        response.set_cookie(key="access_token", value=f"Bearer {access_token}", httponly=True, path="/")
        return response
    except Exception as e:
        db.rollback()
        print(f"❌ Error: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    finally:
        db.close()