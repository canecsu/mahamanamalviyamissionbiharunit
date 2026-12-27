import os
import secrets

from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Literal, Optional
from uuid import UUID

import jwt
from google.auth import exceptions as google_exceptions
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr, Field
from supabase import Client, create_client

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

SUPABASE_URL = os.environ.get("SUPABASE_URL", "your-supabase-url")
# CRITICAL: Use the SERVICE_ROLE key here, not the ANON key!
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "your-supabase-service-role-key")

# --- AUTH CONFIGURATION ---
SECRET_KEY = os.environ.get("SECRET_KEY", "your-super-secret-jwt-key-change-in-production")
GOOGLE_CLIENT_ID = os.environ.get(
    "GOOGLE_CLIENT_ID",
    "242055904453-m4vakbs3bbtug1ck3dt7f7q5qtb5torp.apps.googleusercontent.com",
).strip()
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 Days

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
optional_security = HTTPBearer(auto_error=False)

app = FastAPI(title="Mahamana Admin API")

# The production frontend calls the API through its same-origin Vercel proxy.
# Allow only the public site and the local development frontend for direct calls.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://mahamanamalviyamissionbiharunit.org",
        "https://www.mahamanamalviyamissionbiharunit.org",
        "http://localhost:3000",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# ==========================================
# MODELS
# ==========================================

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=2)
    # Role is removed from here for security. It will be hardcoded in the route.

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    visitor_id: Optional[UUID] = None

class GoogleLogin(BaseModel):
    credential: str = Field(min_length=20)
    visitor_id: Optional[UUID] = None

class VisitorVisit(BaseModel):
    visitor_id: UUID
    device_type: Literal["mobile", "tablet", "computer"]
    marketing_consent: bool = False
    analytics_consent: bool
    count_visit: bool = True

class VisitorChoice(BaseModel):
    visitor_id: UUID

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class PageModel(BaseModel):
    title: str = Field(min_length=2)
    slug: str = Field(min_length=2)
    content: str = ""
    language: str = "en"
    published: bool = False

class GalleryItemModel(BaseModel):
    url: str = Field(min_length=5)
    caption: str = ""
    alt: str = ""
    order: int = 0

class MemberModel(BaseModel):
    name: str = Field(min_length=2)
    role: str = ""
    photo_url: str = ""
    bio: str = ""

class NewsModel(BaseModel):
    title: str = Field(min_length=3)
    description: str = Field(min_length=5)
    image_url: str = ""
    date: Optional[str] = None
    status: str = "draft"
    published: bool = False

class ActivityModel(BaseModel):
    title: str = Field(min_length=3)
    description: str = Field(min_length=5)
    image_url: str = ""
    gallery: List[str] = []
    date: Optional[str] = None
    category: str = "General"
    status: str = "draft"
    published: bool = False

class EventModel(BaseModel):
    year: int = Field(ge=1900, le=2200)
    title: str = Field(min_length=3)
    slug: str = Field(min_length=2)
    description: str = ""
    images: List[str] = []
    video_links: List[str] = []
    status: str = "draft"
    published: bool = False

class BlogModel(BaseModel):
    title: str = Field(min_length=3)
    slug: str = Field(min_length=2)
    content: str = Field(min_length=5)
    author: str = "Admin"
    image_url: str = ""
    date: Optional[str] = None
    status: str = "draft"
    published: bool = False

class VideoModel(BaseModel):
    title: str = Field(min_length=3)
    video_url: str = Field(min_length=8)
    thumbnail_url: str = ""
    event_id: Optional[int] = None
    event_year: Optional[int] = None
    status: str = "draft"
    published: bool = False

class StoreItemModel(BaseModel):
    product_name: str = Field(min_length=2)
    category: str = "General"
    description: str = ""
    price: float = Field(ge=0)
    stock: int = Field(ge=0, default=0)
    image_url: str = ""
    status: str = "active"
    published: bool = True

class DonationModel(BaseModel):
    donor_name: str = Field(min_length=2)
    email: Optional[str] = None
    phone: Optional[str] = None
    amount: float = Field(ge=1)
    transaction_id: str = Field(min_length=3)
    message: str = ""
    status: str = "submitted"

# ==========================================
# AUTHENTICATION & SECURITY UTILS
# ==========================================

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta if expires_delta else timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    res = supabase.table("users").select("*").eq("email", email).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="User not found")
    
    return res.data[0]

def require_admin(user: dict = Depends(get_current_user)):
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

def require_client(user: dict = Depends(get_current_user)):
    if user.get("role") not in ["client", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied")
    return user

def with_timestamps(payload: Dict) -> Dict:
    now = datetime.now(timezone.utc).isoformat()
    payload.setdefault("created_at", now)
    payload["updated_at"] = now
    return payload

def handle_db_response(response, single: bool = False):
    if not response.data:
        if single:
            raise HTTPException(status_code=404, detail="Resource not found")
        return []
    return response.data[0] if single else response.data

# ==========================================
# AUTHENTICATION ROUTES
# ==========================================

@app.post("/auth/register", status_code=status.HTTP_201_CREATED)
def register_user(payload: UserCreate):
    existing = supabase.table("users").select("id").eq("email", payload.email).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pw = get_password_hash(payload.password)
    user_doc = {
        "email": payload.email,
        "password_hash": hashed_pw,
        "name": payload.name,
        "role": "client" # HARDCODED FOR SECURITY
    }
    user_doc = with_timestamps(user_doc)
    
    res = supabase.table("users").insert(user_doc).execute()
    new_user = handle_db_response(res, single=True)
    
    new_user.pop("password_hash", None)
    return {"message": "User created successfully", "user": new_user}

@app.post("/auth/login", response_model=Token)
def login_user(payload: UserLogin):
    res = supabase.table("users").select("*").eq("email", payload.email).execute()
    if not res.data:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user = res.data[0]
    
    if not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["email"], "role": user["role"], "provider": "password"},
        expires_delta=access_token_expires
    )
    
    user_info = {
        "id": user.get("id"),
        "email": user["email"],
        "name": user["name"],
        "role": user["role"]
    }
    if payload.visitor_id:
        link_visitor_to_account(payload.visitor_id, user["id"], "password")

    return {"access_token": access_token, "token_type": "bearer", "user": user_info}

@app.post("/auth/google", response_model=Token)
def login_with_google(payload: GoogleLogin):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=503, detail="Google sign-in is not configured")

    try:
        identity = google_id_token.verify_oauth2_token(
            payload.credential, google_requests.Request(), GOOGLE_CLIENT_ID
        )
    except (ValueError, google_exceptions.TransportError):
        raise HTTPException(status_code=401, detail="Invalid Google sign-in token")

    if identity.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
        raise HTTPException(status_code=401, detail="Invalid Google token issuer")
    if identity.get("email_verified") is not True or not identity.get("sub"):
        raise HTTPException(status_code=401, detail="Google email is not verified")

    email = (identity.get("email") or "").strip().lower()
    if not email:
        raise HTTPException(status_code=401, detail="Google account has no email")

    google_sub = identity["sub"]
    by_google = supabase.table("users").select("*").eq("google_sub", google_sub).execute()
    if by_google.data:
        user = by_google.data[0]
    else:
        by_email = supabase.table("users").select("*").eq("email", email).execute()
        if by_email.data:
            user = by_email.data[0]
            if user.get("google_sub") and user["google_sub"] != google_sub:
                raise HTTPException(status_code=409, detail="This email is linked to another Google account")
            # Google is authoritative for Gmail addresses. Other existing accounts
            # must be linked through a separate authenticated flow.
            if not email.endswith("@gmail.com"):
                raise HTTPException(status_code=409, detail="Sign in with your password for this email")
            updated = supabase.table("users").update({"google_sub": google_sub}).eq("id", user["id"]).execute()
            user = handle_db_response(updated, single=True)
        else:
            user_doc = with_timestamps({
                "email": email,
                "google_sub": google_sub,
                "password_hash": get_password_hash(secrets.token_urlsafe(32)),
                "name": identity.get("name") or email.split("@")[0],
                "role": "client",
            })
            created = supabase.table("users").insert(user_doc).execute()
            user = handle_db_response(created, single=True)

    access_token = create_access_token(
        data={"sub": user["email"], "role": user["role"], "provider": "google"},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    if payload.visitor_id:
        link_visitor_to_account(payload.visitor_id, user["id"], "google")
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {"id": user.get("id"), "email": user["email"], "name": user["name"], "role": user["role"]},
    }

def link_visitor_to_account(visitor_id: UUID, user_id: str, provider: str):
    existing = supabase.table("website_visitors").select("marketing_consent").eq("visitor_id", str(visitor_id)).execute()
    if not existing.data:
        return
    update = {"login_provider": provider}
    if existing.data[0]["marketing_consent"]:
        verified = supabase.table("users").select("google_sub").eq("id", user_id).execute().data or []
        if verified and verified[0].get("google_sub"):
            update["account_user_id"] = user_id
    supabase.table("website_visitors").update(update).eq("visitor_id", str(visitor_id)).execute()

@app.post("/analytics/visit")
def record_visitor_visit(payload: VisitorVisit, credentials: Optional[HTTPAuthorizationCredentials] = Depends(optional_security)):
    if not payload.analytics_consent:
        raise HTTPException(status_code=400, detail="Analytics consent is required")
    visitor_id = str(payload.visitor_id)
    provider = None
    account_user_id = None
    if credentials:
        try:
            token_data = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
            claimed_provider = token_data.get("provider")
            if claimed_provider in ("google", "apple", "password"):
                provider = claimed_provider
            if payload.marketing_consent and token_data.get("sub"):
                account = supabase.table("users").select("id,google_sub").eq("email", token_data["sub"]).execute().data or []
                if account and account[0].get("google_sub"):
                    account_user_id = account[0]["id"]
        except jwt.PyJWTError:
            pass
    existing = supabase.table("website_visitors").select("visit_count,marketing_consent").eq("visitor_id", visitor_id).execute()
    now = datetime.now(timezone.utc).isoformat()
    if existing.data:
        previous = existing.data[0]
        update = {
            "device_type": payload.device_type,
            "last_seen_at": now,
            "visit_count": previous["visit_count"] + (1 if payload.count_visit else 0),
            "marketing_consent": payload.marketing_consent,
            "consent_version": "2026-12-27",
        }
        if previous["marketing_consent"] != payload.marketing_consent:
            update["consented_at"] = now
        if not payload.marketing_consent:
            update["account_user_id"] = None
        elif account_user_id:
            update["account_user_id"] = account_user_id
        if provider:
            update["login_provider"] = provider
        supabase.table("website_visitors").update(update).eq("visitor_id", visitor_id).execute()
    else:
        supabase.table("website_visitors").insert({
            "visitor_id": visitor_id,
            "device_type": payload.device_type,
            "marketing_consent": payload.marketing_consent,
            "consented_at": now,
            "consent_version": "2026-12-27",
            "login_provider": provider,
            "account_user_id": account_user_id,
        }).execute()
    return {"recorded": True}

@app.post("/analytics/withdraw")
def withdraw_visitor_consent(payload: VisitorChoice):
    supabase.table("website_visitors").delete().eq("visitor_id", str(payload.visitor_id)).execute()
    return {"removed": True}

@app.get("/admin/analytics", dependencies=[Depends(require_admin)])
def get_visitor_analytics():
    table = "website_visitors"
    total = supabase.table(table).select("visitor_id", count="exact").limit(1).execute().count or 0
    device_counts = {}
    for device in ("mobile", "tablet", "computer"):
        result = supabase.table(table).select("visitor_id", count="exact").eq("device_type", device).limit(1).execute()
        device_counts[device] = result.count or 0
    provider_counts = {}
    for provider in ("google", "apple", "password"):
        result = supabase.table(table).select("visitor_id", count="exact").eq("login_provider", provider).limit(1).execute()
        provider_counts[provider] = result.count or 0
    marketing = supabase.table(table).select("visitor_id", count="exact").eq("marketing_consent", True).limit(1).execute().count or 0
    recent = supabase.table(table).select("visitor_id,device_type,first_seen_at,last_seen_at,visit_count,marketing_consent,login_provider,account_user_id").order("last_seen_at", desc=True).limit(100).execute().data or []
    opted_in_ids = [row["account_user_id"] for row in recent if row["marketing_consent"] and row["account_user_id"]]
    emails = {}
    if opted_in_ids:
        users = supabase.table("users").select("id,email,google_sub").in_("id", opted_in_ids).execute().data or []
        emails = {str(user["id"]): user["email"] for user in users if user.get("google_sub")}
    for row in recent:
        row["email"] = emails.get(str(row["account_user_id"])) if row["marketing_consent"] else None
        row.pop("account_user_id", None)
    return {"total_visitors": total, "by_device": device_counts, "by_provider": provider_counts, "marketing_opted_in": marketing, "recent": recent}

@app.get("/auth/me")
def get_my_profile(current_user: dict = Depends(get_current_user)):
    current_user.pop("password_hash", None)
    return current_user

@app.get("/healthz")
def health():
    return {"status": "ok", "database": "Supabase Connected"}

# ==========================================
# DYNAMIC CRUD ROUTES GENERATOR
# ==========================================

def create_crud_routes(path: str, table_name: str, model: BaseModel, include_public_filter: bool = False):
    
    @app.post(f"/admin/{path}", dependencies=[Depends(require_admin)])
    def create_item(payload: model):
        doc = with_timestamps(payload.model_dump())
        res = supabase.table(table_name).insert(doc).execute()
        return handle_db_response(res, single=True)

    # Donation records contain personal data; only administrators may read them.
    @app.get(f"/{path}", dependencies=[Depends(require_admin)] if table_name == "donations" else [])
    def list_items():
        query = supabase.table(table_name).select("*")
        if include_public_filter:
            query = query.eq("published", True)
        res = query.order("created_at", desc=True).execute()
        return handle_db_response(res)

    @app.get(f"/admin/{path}", dependencies=[Depends(require_admin)])
    def admin_list_items():
        res = supabase.table(table_name).select("*").order("created_at", desc=True).execute()
        return handle_db_response(res)

    @app.get(f"/{path}/{{item_id}}", dependencies=[Depends(require_admin)] if table_name == "donations" else [])
    def get_item(item_id: int):
        query = supabase.table(table_name).select("*").eq("id", item_id)
        if include_public_filter:
            query = query.eq("published", True)
        res = query.execute()
        return handle_db_response(res, single=True)

    @app.put(f"/admin/{path}/{{item_id}}", dependencies=[Depends(require_admin)])
    def update_item(item_id: int, payload: model):
        doc = payload.model_dump(exclude_unset=True)
        doc["updated_at"] = datetime.now(timezone.utc).isoformat()
        res = supabase.table(table_name).update(doc).eq("id", item_id).execute()
        return handle_db_response(res, single=True)

    @app.delete(f"/admin/{path}/{{item_id}}", dependencies=[Depends(require_admin)])
    def delete_item(item_id: int):
        res = supabase.table(table_name).delete().eq("id", item_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Item not found")
        return {"deleted": True, "id": item_id}

# Initialize all CRUD routes
create_crud_routes("pages", "pages", PageModel)
create_crud_routes("gallery", "gallery", GalleryItemModel)
create_crud_routes("members", "members", MemberModel)
create_crud_routes("news", "news", NewsModel, include_public_filter=True)
create_crud_routes("activities", "activities", ActivityModel, include_public_filter=True)
create_crud_routes("events", "events", EventModel, include_public_filter=True)
create_crud_routes("blogs", "blogs", BlogModel, include_public_filter=True)
create_crud_routes("videos", "videos", VideoModel, include_public_filter=True)
create_crud_routes("store", "store", StoreItemModel, include_public_filter=True)
create_crud_routes("donations", "donations", DonationModel)

# ==========================================
# SPECIFIC / CUSTOM ROUTES
# ==========================================

@app.get("/pages/slug/{slug}")
def get_page_by_slug(slug: str):
    res = supabase.table("pages").select("*").eq("slug", slug).eq("published", True).execute()
    return handle_db_response(res, single=True)

@app.get("/blogs/slug/{slug}")
def get_blog_by_slug(slug: str):
    clean_slug = slug.strip()
    if not clean_slug:
        raise HTTPException(status_code=404, detail="Blog not found")
    # Published is the public visibility flag. Older records may have an empty
    # status or whitespace accidentally saved around the URL name.
    res = supabase.table("blogs").select("*").eq("slug", clean_slug).eq("published", True).execute()
    if res.data:
        return res.data[0]
    if clean_slug.isdecimal():
        by_id = supabase.table("blogs").select("*").eq("id", int(clean_slug)).eq("published", True).execute()
        if by_id.data:
            return by_id.data[0]
    published = supabase.table("blogs").select("*").eq("published", True).execute()
    for post in published.data or []:
        if str(post.get("slug") or "").strip() == clean_slug:
            return post
    raise HTTPException(status_code=404, detail="Blog not found")

@app.get("/events/year/{year}")
def get_events_by_year(year: int):
    res = supabase.table("events").select("*").eq("year", year).eq("published", True).order("created_at", desc=True).execute()
    return handle_db_response(res)

@app.post("/donations/request")
def create_donation_request(payload: DonationModel):
    doc = with_timestamps(payload.model_dump())
    res = supabase.table("donations").insert(doc).execute()
    return handle_db_response(res, single=True)

@app.get("/client/dashboard", dependencies=[Depends(require_client)])
def get_client_dashboard(current_user: dict = Depends(get_current_user)):
    return {
        "message": f"Welcome to the client portal, {current_user['name']}!",
        "role": current_user['role']
    }
