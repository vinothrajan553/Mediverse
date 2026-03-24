from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request, HTTPException
import jwt 
from datetime import datetime
from .models import SECRET_KEY, ALGORITHM, create_access_token, create_refresh_token
from fastapi.responses import JSONResponse

SECRET_KEY = "10167873ce97fc41b8e83cba6af1c9f44787a5584597f26a48bf9feab2cd64a0"
ALGORITHM = "HS256"

# PROTECTED_PATHS = [
#     "/get_chat_history",
#     "/get_sessions_with_history",
#     "/get_chat_sessions",
#     "/create_chat_session",
#     "/chat"
# ]
EXCLUDED_PATHS = ["/login", "/logout", "/register", "/", "/v1/completions", "/v1/chat", "refresh"]  # Public routes

class UserAuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
            print("entering into user authmiddleware.......")
            # Skip authentication for excluded (public) routes
            if request.url.path in EXCLUDED_PATHS:
                return await call_next(request)

            # if request.url.path in PROTECTED_PATHS:
            token = request.cookies.get("access_token") or request.headers.get("Authorization")
            print("token for the user",token)

            if not token:
                raise HTTPException(status_code=401, detail="Not authenticated")

            if token.startswith("Bearer "):
                token = token.split(" ")[1]

            try:
                payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
                exp_timestamp = payload.get("exp")

                if exp_timestamp and datetime.utcfromtimestamp(exp_timestamp) < datetime.utcnow():
                    raise HTTPException(status_code=401, detail="Token expired")

            except jwt.PyJWTError:
                raise HTTPException(status_code=403, detail="Invalid token")

            return await call_next(request)
    
    
# class TokenMiddleware(BaseHTTPMiddleware):
#     async def dispatch(self, request: Request, call_next):

#         if request.url.path in ["/login", "/refresh", "/docs"]:
#             return await call_next(request)
        
#         token = request.cookies.get("access_token")
#         print(" token from tokenmiddleware...",token)

#         if not token:
#             return JSONResponse(status_code=401, content={"detail": "Access token missing"})

#         try:
#             jwt.decode(token.replace("Bearer ", ""), SECRET_KEY, algorithms=[ALGORITHM])
#         except jwt.ExpiredSignatureError:
#             print("❗ Expired token detected — Refreshing required!")
#             refresh_token = request.cookies.get("refresh_token")
#             print("refresh token from tokenmiddleware...",refresh_token)
#             if not refresh_token:
#                 return JSONResponse(status_code=403, content={"detail": "Refresh token missing"})

#             try:
#                 print("entering..")
#                 print("🔍 Refresh Token Value:", refresh_token)  # Check if refresh token is even present
#                 payload = jwt.decode(refresh_token.replace("Bearer ", ""), SECRET_KEY, algorithms=[ALGORITHM])
#                 print("🔎 Decoded Refresh Token Payload:", payload)
#                 new_access_token = create_access_token(data={"sub": payload.get("sub"), "username": payload.get("username")})
#                 print("✅ Refreshed Token:", new_access_token)


#                 # Automatically attach new token to response
#                 response = await call_next(request)
#                 response.set_cookie(key="access_token", value=f"Bearer {new_access_token}", httponly=True)
#                 print("response from tokenmiddleware...",response)
#                 return response

#             except jwt.PyJWTError:
#                 return JSONResponse(status_code=403, content={"detail": "Invalid refresh token"})

#         return await call_next(request)

# class TokenMiddleware(BaseHTTPMiddleware):
#     async def dispatch(self, request: Request, call_next):

#         print("🍪 All Cookies from request:", request.cookies)
#         if request.url.path in ["/login", "/refresh", "/docs"]:
#             return await call_next(request)
#         token = request.cookies.get("access_token")

#         if not token:
#             return JSONResponse(status_code=401, content={"detail": "Access token missing"})

#         try:
#             jwt.decode(token.replace("Bearer ", ""), SECRET_KEY, algorithms=[ALGORITHM])
#         except jwt.ExpiredSignatureError:
#             print("❗ Expired token detected — Removing expired access token and refreshing...")

#             # Remove the expired access token from cookies
#             response = JSONResponse(status_code=401, content={"detail": "Access token expired"})
#             response.delete_cookie(key="access_token")

#             refresh_token = request.cookies.get("refresh_token")
#             print("refresh token from tokenmiddleware...", refresh_token)

#             if not refresh_token:
#                 return JSONResponse(status_code=403, content={"detail": "Refresh token missing"})

#             try:
#                 print("🔍 Refresh Token Value:", refresh_token)
#                 payload = jwt.decode(refresh_token.replace("Bearer ", ""), SECRET_KEY, algorithms=[ALGORITHM])
#                 print("🔎 Decoded Refresh Token Payload:", payload)
                
#                 new_access_token = create_access_token(
#                     data={"sub": payload.get("sub"), "username": payload.get("username")}
#                 )
#                 print("✅ Refreshed Token:", new_access_token)

#                 # Automatically attach new token to response
#                 response = await call_next(request)
#                 response.set_cookie(key="access_token", value=f"Bearer {new_access_token}", httponly=True)
#                 print("response from tokenmiddleware...", response)
#                 return response

#             except jwt.PyJWTError:
#                 return JSONResponse(status_code=403, content={"detail": "Invalid refresh token"})

#         return await call_next(request)
