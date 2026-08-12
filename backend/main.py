rom fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware

from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta

from backend.database import client

# -----------------------------
# App
# -----------------------------

app = FastAPI(title="Role-Based Access Calculator API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# Password hashing
# -----------------------------

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# -----------------------------
# JWT configuration
# -----------------------------

SECRET_KEY = "role-based-calculator-secret-key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

security = HTTPBearer()


# -----------------------------
# CORS
# -----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:3000",
    "http://127.0.0.1:8001",
    "https://role-based-access-calculator.onrender.com"
],

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# Database
# -----------------------------

db = client["role_based_calculator"]
users_collection = db["users"]
calculations_collection = db["calculations"]


# -----------------------------
# Home
# -----------------------------

@app.get("/")
def root():
    return {
        "message": "Role-Based Access Calculator API is running"
    }


# -----------------------------
# Health Check
# -----------------------------

@app.get("/health")
def health():
    try:
        client.admin.command("ping")

        return {
            "status": "healthy",
            "database": "connected"
        }

    except Exception as e:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e)
        }


# -----------------------------
# Signup
# -----------------------------

class SignupRequest(BaseModel):
    username: str
    password: str
    role: str = "member"


@app.post("/signup")
def signup(data: SignupRequest):

    allowed_roles = ["admin", "manager", "member"]

    if data.role.lower() not in allowed_roles:
        raise HTTPException(
            status_code=400,
            detail="Invalid role. Choose admin, manager, or member."
        )

    existing_user = users_collection.find_one(
        {"username": data.username}
    )

    if existing_user:
        return {
            "success": False,
            "message": "Username already exists"
        }

    hashed_password = pwd_context.hash(data.password)

    users_collection.insert_one({
        "username": data.username,
        "password": hashed_password,
        "role": data.role.lower()
    })

    return {
        "success": True,
        "message": "User created successfully",
        "username": data.username,
        "role": data.role.lower()
    }


# -----------------------------
# Login
# -----------------------------

class LoginRequest(BaseModel):
    username: str
    password: str


@app.post("/login")
def login(data: LoginRequest):

    user = users_collection.find_one(
        {"username": data.username}
    )

    if not user:
        return {
            "success": False,
            "message": "Invalid username or password"
        }

    if not pwd_context.verify(
        data.password,
        user["password"]
    ):
        return {
            "success": False,
            "message": "Invalid username or password"
        }

    token_data = {
        "sub": user["username"],
        "role": user["role"],
        "exp": datetime.utcnow()
        + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    }

    access_token = jwt.encode(
        token_data,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return {
        "success": True,
        "message": "Login successful",
        "username": user["username"],
        "role": user["role"],
        "access_token": access_token
    }


# -----------------------------
# Get current logged-in user
# -----------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        username = payload.get("sub")
        role = payload.get("role")

        if not username or not role:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

        return {
            "username": username,
            "role": role
        }

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


# -----------------------------
# Calculator
# -----------------------------

class CalculationRequest(BaseModel):
    number1: float
    number2: float
    operation: str


@app.post("/calculate")
def calculate(
    data: CalculationRequest,
    current_user: dict = Depends(get_current_user)
):

    role = current_user["role"]
    username = current_user["username"]

    # Role-based permissions
    permissions = {
        "admin": ["+", "-", "*", "/"],
        "manager": ["+", "-"],
        "member": ["+"]
    }

    allowed_operations = permissions.get(role, [])

    # Backend RBAC check
    if data.operation not in allowed_operations:
        raise HTTPException(
            status_code=403,
            detail=f"Role '{role}' is not allowed to perform '{data.operation}'"
        )

    # Perform calculation
    if data.operation == "+":
        result = data.number1 + data.number2

    elif data.operation == "-":
        result = data.number1 - data.number2

    elif data.operation == "*":
        result = data.number1 * data.number2

    elif data.operation == "/":

        if data.number2 == 0:
            raise HTTPException(
                status_code=400,
                detail="Cannot divide by zero"
            )

        result = data.number1 / data.number2

    else:
        raise HTTPException(
            status_code=400,
            detail="Invalid operation"
        )

    # Save calculation to MongoDB
    calculations_collection.insert_one({
        "username": username,
        "role": role,
        "number1": data.number1,
        "number2": data.number2,
        "operation": data.operation,
        "result": result,
        "created_at": datetime.utcnow()
    })

    return {
        "success": True,
        "username": username,
        "role": role,
        "number1": data.number1,
        "number2": data.number2,
        "operation": data.operation,
        "result": result
    }


# -----------------------------
# Calculation History
# -----------------------------

@app.get("/history")
def history(
    current_user: dict = Depends(get_current_user)
):
    username = current_user["username"]

    calculations = calculations_collection.find(
        {"username": username}
    ).sort("created_at", -1)

    history_data = []

    for calculation in calculations:
        history_data.append({
            "number1": calculation["number1"],
            "number2": calculation["number2"],
            "operation": calculation["operation"],
            "result": calculation["result"],
            "created_at": calculation["created_at"].isoformat()
        })

    return {
        "success": True,
        "history": history_data
    }


@app.delete("/history")
def clear_history(
    current_user: dict = Depends(get_current_user)
):
    username = current_user["username"]

    calculations_collection.delete_many(
        {"username": username}
    )

    return {
        "success": True,
        "message": "Calculation history cleared"
    }