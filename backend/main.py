import os
import json
import google.generativeai as genai
from fastapi import FastAPI, Depends, HTTPException, status
from dotenv import load_dotenv

load_dotenv()
from sqlalchemy.orm import Session
from typing import List, Optional

from . import models, schemas, crud
from .database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Initialize Gemini
API_KEY = os.getenv("API_KEY")
if API_KEY:
    genai.configure(api_key=API_KEY)

class ModerationRequest(schemas.BaseModel):
    text: str

class ModerationResponse(schemas.BaseModel):
    isSafe: bool
    reason: Optional[str] = None

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/users", response_model=schemas.User)
def create_or_update_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user(db, user_id=user.userId)
    if db_user:
        return crud.update_user(db=db, user=user)
    return crud.create_user(db=db, user=user)

@app.get("/users/{user_id}", response_model=schemas.User)
def read_user(user_id: str, db: Session = Depends(get_db)):
    db_user = crud.get_user(db, user_id=user_id)
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db_user

@app.get("/posts", response_model=List[schemas.Post])
def read_posts(city: Optional[str] = None, db: Session = Depends(get_db)):
    posts = crud.get_posts(db, city=city)
    return posts

@app.post("/posts", response_model=schemas.Post)
def create_post(post: schemas.PostCreate, db: Session = Depends(get_db)):
    return crud.create_post(db=db, post=post)

@app.post("/posts/{post_id}/vote", response_model=schemas.Post)
def vote_post(post_id: str, vote: schemas.VoteRequest, db: Session = Depends(get_db)):
    updated_post = crud.vote_post(db, user_id=vote.userId, post_id=post_id, vote_type=vote.vote_type)
    if not updated_post:
         raise HTTPException(status_code=404, detail="Post not found")

    # We need to construct the response manually or use the helper in crud
    # The crud.vote_post returns the Post model object, which SQLAlchemy handles.
    # However, we need to ensure 'votedBy' is populated correctly.
    # Since crud.vote_post returns a model instance, we might need to refresh or eager load.
    # But crud.get_posts does manual construction.

    voted_by = {v.user_id: v.vote_type for v in updated_post.votes}
    p_dict = updated_post.__dict__.copy()
    p_dict['votedBy'] = voted_by
    return p_dict

@app.post("/posts/{post_id}/report", response_model=schemas.Post)
def report_post(post_id: str, db: Session = Depends(get_db)):
    updated_post = crud.report_post(db, post_id=post_id)
    if not updated_post:
        raise HTTPException(status_code=404, detail="Post not found")

    voted_by = {v.user_id: v.vote_type for v in updated_post.votes}
    p_dict = updated_post.__dict__.copy()
    p_dict['votedBy'] = voted_by
    return p_dict

@app.get("/chats", response_model=List[schemas.ChatMessage])
def read_chats(city: Optional[str] = None, db: Session = Depends(get_db)):
    return crud.get_chats(db, city=city)

@app.post("/chats", response_model=schemas.ChatMessage)
def create_chat(chat: schemas.ChatMessageCreate, db: Session = Depends(get_db)):
    return crud.create_chat(db=db, chat=chat)

@app.post("/moderate", response_model=ModerationResponse)
async def moderate_content(request: ModerationRequest):
    if not API_KEY:
        # If no API key, default to safe to not block users
        return {"isSafe": True}

    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        prompt = f"""Analyze the following anonymous confession for:
        1. Specific names of people.
        2. Phone numbers or email addresses.
        3. Physical addresses.
        4. Hate speech, direct threats, or extreme harassment.

        Confession: "{request.text}"

        Return a JSON response indicating if it's safe to post.
        Format: {{"isSafe": boolean, "reason": string}}"""

        response = model.generate_content(prompt)
        text_response = response.text

        # Clean up code blocks if present
        if text_response.startswith("```json"):
            text_response = text_response[7:].strip()
            if text_response.endswith("```"):
                text_response = text_response[:-3].strip()
        elif text_response.startswith("```"):
             text_response = text_response[3:].strip()
             if text_response.endswith("```"):
                text_response = text_response[:-3].strip()

        result = json.loads(text_response)
        return result
    except Exception as e:
        print(f"Moderation error: {e}")
        return {"isSafe": True}
