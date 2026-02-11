from sqlalchemy import Boolean, Column, Integer, String, Enum, ForeignKey, BigInteger, JSON
from sqlalchemy.orm import relationship
from .database import Base
import enum
import uuid

class Category(str, enum.Enum):
    Relationships = 'Relationships'
    College = 'College'
    Work = 'Work'
    Secrets = 'Secrets'
    Funny = 'Funny'
    General = 'General'

class User(Base):
    __tablename__ = "users"

    userId = Column(String, primary_key=True, index=True, default=lambda: uuid.uuid4().hex)
    username = Column(String, nullable=True)
    avatar = Column(String, nullable=True)
    city = Column(String, nullable=True)
    onboarded = Column(Boolean, default=False)
    joinedAt = Column(BigInteger)

    posts = relationship("Post", back_populates="author_user")
    chats = relationship("ChatMessage", back_populates="sender_user")
    votes = relationship("Vote", back_populates="user")

class Post(Base):
    __tablename__ = "posts"

    id = Column(String, primary_key=True, index=True, default=lambda: uuid.uuid4().hex)
    city = Column(String, index=True)
    author = Column(String)
    authorId = Column(String, ForeignKey("users.userId"))
    text = Column(String)
    category = Column(Enum(Category))
    timestamp = Column(BigInteger)
    upvotes = Column(Integer, default=0)
    downvotes = Column(Integer, default=0)
    reports = Column(Integer, default=0)

    author_user = relationship("User", back_populates="posts")
    votes = relationship("Vote", back_populates="post")

class Vote(Base):
    __tablename__ = "votes"

    user_id = Column(String, ForeignKey("users.userId"), primary_key=True)
    post_id = Column(String, ForeignKey("posts.id"), primary_key=True)
    vote_type = Column(String) # 'up' or 'down'

    user = relationship("User", back_populates="votes")
    post = relationship("Post", back_populates="votes")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String, primary_key=True, index=True, default=lambda: uuid.uuid4().hex)
    sender = Column(String)
    senderId = Column(String, ForeignKey("users.userId"))
    text = Column(String)
    timestamp = Column(BigInteger)
    city = Column(String, index=True)

    sender_user = relationship("User", back_populates="chats")
