from jwt import PyJWTError
import jwt
from fastapi import Depends,HTTPException, APIRouter,Request
from pydantic import BaseModel
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordBearer
import uuid
from passlib.context import CryptContext
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from .models import get_db, create_access_token, create_refresh_token,verify_password, decode_jwt,SECRET_KEY,ALGORITHM,get_password_hash
from user_management.utils import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

async def global_auth_dependency(request: Request, db: Session = Depends(get_db)):
    public_routes = ["/", "/login", "/register", "/docs", "/openapi.json", "/process_text", "/process_audio", "/upload_audio", "/add_template", "/templates/", "/show_user_templates/", "/init_templates/", "/auth"]
    print(" entered into global auth....")
    if request.url.path in public_routes:
        return None  

    token = request.cookies.get("access_token") or request.headers.get("Authorization")

    if not token:
        return RedirectResponse(url="/login")

    if token.startswith("Bearer "):
        token = token.split(" ")[1]

    payload = decode_jwt(token)

    if isinstance(payload, HTMLResponse):
        return payload

    if not isinstance(payload, dict):
        return RedirectResponse(url="/login")

    user_id = payload.get("sub")
    username = payload.get("username")

    if not user_id or not username:
        return RedirectResponse(url="/login")

    
    user = db.query(User).filter(User.user_id == user_id, User.username == username).first()
    if not user:
        return RedirectResponse(url="/login")  

    return {"user_id": user_id, "username": username}

router = APIRouter()


#----------------------
"""
@router.post("/register")
def register(form_data: UserCreate, db: Session = Depends(get_db)):
    print("Received form data:", form_data.dict())  # Log the received data
    username = form_data.username
    email = form_data.email
    password = form_data.password

    if not username or not email or not password:
        raise HTTPException(status_code=400, detail="All fields are required!")

    # Check if username or email already exists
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
    access_token = create_access_token(data={"sub": user_id, "username": username})
    response = JSONResponse(content={"access_token": access_token, "token_type": "bearer"})
    response.set_cookie(key="access_token", value=f"Bearer {access_token}", httponly=True)
    return response
"""
class LoginRequest(BaseModel):
    username: str
    password: str

# @router.post("/login")
# def login(
#     login_data: LoginRequest,  
#     db: Session = Depends(get_db)
# ):
#     user = db.query(User).filter(User.username == login_data.username).first()

#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     if not verify_password(login_data.password, user.password_hash):
#         raise HTTPException(status_code=401, detail="Invalid credentials")

#     access_token = create_access_token(data={"sub": user.user_id, "username": user.username})

#     response = JSONResponse(content={
#         "access_token": access_token,
#         "token_type": "bearer",
#         "user_id": user.user_id,
#         "username": user.username
#     })
#     response.set_cookie(key="access_token", value=f"Bearer {access_token}", httponly=True)

#     return response
@router.post("/login")
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    print(f"🔍 Checking login for user: {login_data.username}")

    user = db.query(User).filter(User.username == login_data.username).first()

    if not user:
        print("❌ User not found in the database")
        raise HTTPException(status_code=404, detail="User not found")

    print("✅ User found in the database")

    if not verify_password(login_data.password, user.password_hash):
        print("❌ Password does not match")
        raise HTTPException(status_code=401, detail="Invalid credentials")

    print("✅ Password verified")

    # Generate tokens
    access_token = create_access_token(data={"sub": user.user_id, "username": user.username})
    refresh_token = create_refresh_token(data={"sub": user.user_id, "username": user.username})

    response = JSONResponse(content={
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user_id": user.user_id,
        "username": user.username
    })

    # Set tokens in HTTP-only cookies
    response.set_cookie(key="access_token", value=f"Bearer {access_token}", httponly=True)
    response.set_cookie(key="refresh_token", value=f"Bearer {refresh_token}", httponly=True)

    print("✅ Login successful")
    return response


@router.post("/refresh")
def refresh_token(request: Request):
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(status_code=403, detail="Refresh token missing")

    try:
        payload = jwt.decode(refresh_token.replace("Bearer ", ""), SECRET_KEY, algorithms=[ALGORITHM])
        new_access_token = create_access_token(data={"sub": payload.get("sub")})

        response = JSONResponse(content={
            "access_token": new_access_token,
            "token_type": "bearer"
        })

        # Set new access token in cookie
        response.set_cookie(key="access_token", value=f"Bearer {new_access_token}", httponly=True)
        return response

    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=403, detail="Refresh token expired")

    except jwt.exceptions.DecodeError:
        raise HTTPException(status_code=403, detail="Invalid refresh token")

    except PyJWTError:
        raise HTTPException(status_code=403, detail="Invalid refresh token")


@router.get("/logout")
def logout(request: Request):
    response = JSONResponse(content={"message": "Logout successful"})
    response.delete_cookie("access_token")
    return response

@router.get("/get_user_id")
def get_user_id(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    print("✅ Route /get_user_id called") 
    payload = decode_jwt(token)
    print("Payload type:", type(payload))
    print("Payload content:", payload)

    
    if isinstance(payload, HTMLResponse):
        print("Payload is HTMLResponse")
        return RedirectResponse(url="/", status_code=302)

    if not isinstance(payload, dict):
        print("Payload is not a dictionary")
        return RedirectResponse(url="/", status_code=302)

    user_id = payload.get("sub")
    username = payload.get("username")

    if not user_id:
        return RedirectResponse(url="/", status_code=302)

    user = db.query(User).filter(User.user_id == user_id, User.username == username).first()
    if not user:
        return RedirectResponse(url="/", status_code=302)

    return {
        "user_id": user_id,
        "username": username,
        "authenticated": True
    }


