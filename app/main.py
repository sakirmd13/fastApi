from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
import json
import os

# FastAPI app create kar rahe hain
app = FastAPI()

# ------------------ CORS ------------------
# Ye allow karta hai ki frontend (React/HTML/JS) backend ko access kar sake
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # sabko allow (production me change karna chahiye)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------ FILE PATH ------------------
# current file ka absolute path nikal rahe hain
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# user.json ka path bana rahe hain (safe way)
FILE = os.path.join(BASE_DIR, "user.json")


# ------------------ MODELS ------------------

# Signup ke liye model
class User(BaseModel):
    username: str
    password: str
    email: EmailStr   # email validate karega automatically
    phone: int

# Login ke liye model
class LoginUser(BaseModel):
    username: str
    password: str

# Profile update ke liye model
class UpdateProfile(BaseModel):
    username: str
    email: EmailStr
    phone: int
    image: str = ""   # default empty image

# Password change ke liye model
class ChangePassword(BaseModel):
    username: str
    new_password: str


# ------------------ FILE HANDLING ------------------

# Agar file exist nahi karti to empty list ke sath create karo
if not os.path.exists(FILE):
    with open(FILE, "w") as f:
        json.dump([], f)

# Data read karne ka function
def read_data():
    try:
        with open(FILE, "r") as f:
            return json.load(f)   # json ko python list me convert karega
    except:
        return []   # agar error aaye to empty list return

# Data write karne ka function
def write_data(data):
    with open(FILE, "w") as f:
        json.dump(data, f, indent=4)   # pretty format me save


# ------------------ APIs ------------------

# ================= SIGNUP =================
@app.post("/signup")
def signup(user: User):
    data = read_data()   # existing users load karo

    # check karo username already hai ya nahi
    for u in data:
        if u["username"] == user.username:
            return {"status": "fail", "message": "Username already exists"}

    # new user ko dict me convert karo
    new_user = user.dict()
    new_user["image"] = ""   # default image empty

    # data me add karo
    data.append(new_user)
    write_data(data)

    return {"status": "success", "message": "User registered"}


# ================= LOGIN =================
@app.post("/login")
def login(user: LoginUser):
    data = read_data()

    # user match karo username + password se
    for u in data:
        if u["username"] == user.username and u["password"] == user.password:
            return {"status": "success", "user": u}

    return {"status": "fail", "message": "Invalid credentials"}


# ================= GET USERS (Dashboard) =================
@app.get("/users")
def get_users():
    return read_data()   # sab users return


# ================= UPDATE PROFILE =================
@app.put("/update-profile")
def update_profile(updated: UpdateProfile):
    data = read_data()

    for u in data:
        if u["username"] == updated.username:
            u["email"] = updated.email
            u["phone"] = updated.phone

            if updated.image:   # 🔥 IMPORTANT FIX
                u["image"] = updated.image

    write_data(data)
    return {"status": "success"}
# ================= CHANGE PASSWORD =================
@app.put("/change-password")
def change_password(data_in: ChangePassword):
    data = read_data()
    found = False

    for u in data:
        if u["username"] == data_in.username:
            # password change karo
            u["password"] = data_in.new_password
            found = True

    if not found:
        return {"status": "fail", "message": "User not found"}

    write_data(data)
    return {"status": "success", "message": "Password changed"}


# ================= TEST API =================
@app.get("/")
def home():
    return {"message": "Backend Running "}