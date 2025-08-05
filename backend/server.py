from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext
import hashlib

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "tumblr-2010-secret-key-very-secure"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30 * 24 * 60  # 30 days

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Pydantic Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: str
    password_hash: str
    display_name: str
    bio: Optional[str] = ""
    avatar: Optional[str] = ""
    followers: List[str] = Field(default_factory=list)
    following: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    display_name: str
    bio: Optional[str] = ""
    avatar: Optional[str] = ""

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    display_name: str
    bio: str
    avatar: str
    followers_count: int
    following_count: int
    posts_count: int

class Post(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    username: str
    user_avatar: str
    type: str  # text, photo, quote, link, chat, video, audio
    content: Optional[str] = ""
    title: Optional[str] = ""
    image: Optional[str] = ""
    quote: Optional[str] = ""
    source: Optional[str] = ""
    link: Optional[str] = ""
    description: Optional[str] = ""
    tags: List[str] = Field(default_factory=list)
    likes: List[str] = Field(default_factory=list)
    reblogs: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PostCreate(BaseModel):
    type: str
    content: Optional[str] = ""
    title: Optional[str] = ""
    image: Optional[str] = ""
    quote: Optional[str] = ""
    source: Optional[str] = ""
    link: Optional[str] = ""
    description: Optional[str] = ""
    tags: List[str] = Field(default_factory=list)

class PostResponse(BaseModel):
    id: str
    user_id: str
    username: str
    user_avatar: str
    type: str
    content: Optional[str]
    title: Optional[str]
    image: Optional[str]
    quote: Optional[str]
    source: Optional[str]
    link: Optional[str]
    description: Optional[str]
    tags: List[str]
    likes_count: int
    reblogs_count: int
    is_liked: bool
    is_reblogged: bool
    created_at: datetime
    timestamp: str

class Token(BaseModel):
    access_token: str
    token_type: str

# Utility functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"username": username})
    if user is None:
        raise credentials_exception
    return User(**user)

def format_timestamp(dt: datetime) -> str:
    now = datetime.utcnow()
    diff = now - dt
    
    if diff.days > 0:
        return f"{diff.days} day{'s' if diff.days > 1 else ''} ago"
    elif diff.seconds > 3600:
        hours = diff.seconds // 3600
        return f"{hours} hour{'s' if hours > 1 else ''} ago"
    elif diff.seconds > 60:
        minutes = diff.seconds // 60
        return f"{minutes} minute{'s' if minutes > 1 else ''} ago"
    else:
        return "Just now"

# Authentication routes
@api_router.post("/register", response_model=Token)
async def register_user(user_data: UserCreate):
    # Check if username or email already exists
    existing_user = await db.users.find_one({
        "$or": [{"username": user_data.username}, {"email": user_data.email}]
    })
    
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Username or email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hashed_password,
        display_name=user_data.display_name,
        bio=user_data.bio,
        avatar=user_data.avatar or "https://images.unsplash.com/photo-1653288698745-b598d0a3e603?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwyfHx2aW50YWdlJTIwYWVzdGhldGljfGVufDB8fHxibHVlfDE3NTQ0MzE2NzZ8MA&ixlib=rb-4.1.0&q=85"
    )
    
    await db.users.insert_one(user.dict())
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.post("/login", response_model=Token)
async def login_user(user_credentials: UserLogin):
    user = await db.users.find_one({"username": user_credentials.username})
    
    if not user or not verify_password(user_credentials.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["username"]}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    posts_count = await db.posts.count_documents({"user_id": current_user.id})
    
    return UserResponse(
        id=current_user.id,
        username=current_user.username,
        display_name=current_user.display_name,
        bio=current_user.bio,
        avatar=current_user.avatar,
        followers_count=len(current_user.followers),
        following_count=len(current_user.following),
        posts_count=posts_count
    )

# Post routes
@api_router.post("/posts", response_model=PostResponse)
async def create_post(post_data: PostCreate, current_user: User = Depends(get_current_user)):
    post = Post(
        user_id=current_user.id,
        username=current_user.username,
        user_avatar=current_user.avatar,
        **post_data.dict()
    )
    
    await db.posts.insert_one(post.dict())
    
    return PostResponse(
        **post.dict(),
        likes_count=0,
        reblogs_count=0,
        is_liked=False,
        is_reblogged=False,
        timestamp=format_timestamp(post.created_at)
    )

@api_router.get("/posts", response_model=List[PostResponse])
async def get_posts(current_user: User = Depends(get_current_user)):
    # Get posts from users the current user is following + their own posts
    following_ids = current_user.following + [current_user.id]
    
    posts = await db.posts.find(
        {"user_id": {"$in": following_ids}}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    post_responses = []
    for post_data in posts:
        post = Post(**post_data)
        post_responses.append(PostResponse(
            **post.dict(),
            likes_count=len(post.likes),
            reblogs_count=len(post.reblogs),
            is_liked=current_user.id in post.likes,
            is_reblogged=current_user.id in post.reblogs,
            timestamp=format_timestamp(post.created_at)
        ))
    
    return post_responses

@api_router.post("/posts/{post_id}/like")
async def like_post(post_id: str, current_user: User = Depends(get_current_user)):
    post = await db.posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    if current_user.id in post["likes"]:
        # Unlike
        await db.posts.update_one(
            {"id": post_id},
            {"$pull": {"likes": current_user.id}}
        )
        return {"message": "Post unliked", "liked": False}
    else:
        # Like
        await db.posts.update_one(
            {"id": post_id},
            {"$push": {"likes": current_user.id}}
        )
        return {"message": "Post liked", "liked": True}

@api_router.post("/posts/{post_id}/reblog")
async def reblog_post(post_id: str, current_user: User = Depends(get_current_user)):
    post = await db.posts.find_one({"id": post_id})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    if current_user.id in post["reblogs"]:
        # Un-reblog
        await db.posts.update_one(
            {"id": post_id},
            {"$pull": {"reblogs": current_user.id}}
        )
        return {"message": "Post un-reblogged", "reblogged": False}
    else:
        # Reblog
        await db.posts.update_one(
            {"id": post_id},
            {"$push": {"reblogs": current_user.id}}
        )
        return {"message": "Post reblogged", "reblogged": True}

@api_router.post("/users/{username}/follow")
async def follow_user(username: str, current_user: User = Depends(get_current_user)):
    if username == current_user.username:
        raise HTTPException(status_code=400, detail="Cannot follow yourself")
    
    target_user = await db.users.find_one({"username": username})
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    target_user_id = target_user["id"]
    
    if target_user_id in current_user.following:
        # Unfollow
        await db.users.update_one(
            {"id": current_user.id},
            {"$pull": {"following": target_user_id}}
        )
        await db.users.update_one(
            {"id": target_user_id},
            {"$pull": {"followers": current_user.id}}
        )
        return {"message": f"Unfollowed {username}", "following": False}
    else:
        # Follow
        await db.users.update_one(
            {"id": current_user.id},
            {"$push": {"following": target_user_id}}
        )
        await db.users.update_one(
            {"id": target_user_id},
            {"$push": {"followers": current_user.id}}
        )
        return {"message": f"Now following {username}", "following": True}

@api_router.get("/")
async def root():
    return {"message": "Ambrosia 2010 API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()