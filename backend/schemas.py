from pydantic import BaseModel
from typing import Optional, Dict, List
from enum import Enum

class Category(str, Enum):
    Relationships = 'Relationships'
    College = 'College'
    Work = 'Work'
    Secrets = 'Secrets'
    Funny = 'Funny'
    General = 'General'

class UserBase(BaseModel):
    username: Optional[str] = None
    avatar: Optional[str] = None
    city: Optional[str] = None
    onboarded: bool = False
    joinedAt: int

class UserCreate(UserBase):
    userId: Optional[str] = None

class User(UserBase):
    userId: str
    class Config:
        from_attributes = True

class VoteRequest(BaseModel):
    userId: str
    vote_type: str # 'up' or 'down'

class PostBase(BaseModel):
    city: str
    author: str
    authorId: str
    text: str
    category: Category
    timestamp: int
    upvotes: int = 0
    downvotes: int = 0
    reports: int = 0

class PostCreate(PostBase):
    id: Optional[str] = None

class Post(PostBase):
    id: str
    votedBy: Dict[str, str] = {} # user_id -> vote_type

    class Config:
        from_attributes = True

class ChatMessageBase(BaseModel):
    sender: str
    senderId: str
    text: str
    timestamp: int
    city: str

class ChatMessageCreate(ChatMessageBase):
    id: Optional[str] = None

class ChatMessage(ChatMessageBase):
    id: str
    class Config:
        from_attributes = True
