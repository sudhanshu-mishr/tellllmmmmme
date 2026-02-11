from sqlalchemy.orm import Session, joinedload
from . import models, schemas
from sqlalchemy import desc
import uuid

def get_user(db: Session, user_id: str):
    return db.query(models.User).filter(models.User.userId == user_id).first()

def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(
        userId=user.userId if user.userId else uuid.uuid4().hex,
        username=user.username,
        avatar=user.avatar,
        city=user.city,
        onboarded=user.onboarded,
        joinedAt=user.joinedAt
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user: schemas.UserCreate):
    db_user = get_user(db, user.userId)
    if db_user:
        db_user.username = user.username
        db_user.avatar = user.avatar
        db_user.city = user.city
        db_user.onboarded = user.onboarded
        # joinedAt usually doesn't change, but we can update it if needed or ignore
        db.commit()
        db.refresh(db_user)
    return db_user

def get_posts(db: Session, city: str = None, skip: int = 0, limit: int = 100):
    query = db.query(models.Post).options(joinedload(models.Post.votes))
    if city:
        query = query.filter(models.Post.city == city)

    # Sort by timestamp desc by default? Frontend does sorting.
    # But let's return all for now or recent ones.
    posts = query.offset(skip).limit(limit).all()

    # Transform for schema
    result = []
    for p in posts:
        voted_by = {v.user_id: v.vote_type for v in p.votes}
        p_dict = p.__dict__.copy()
        p_dict['votedBy'] = voted_by
        result.append(p_dict)

    return result

def create_post(db: Session, post: schemas.PostCreate):
    db_post = models.Post(
        id=post.id if post.id else uuid.uuid4().hex,
        city=post.city,
        author=post.author,
        authorId=post.authorId,
        text=post.text,
        category=post.category,
        timestamp=post.timestamp,
        upvotes=post.upvotes,
        downvotes=post.downvotes,
        reports=post.reports
    )
    db.add(db_post)
    db.commit()
    db.refresh(db_post)

    # Return with empty votedBy
    p_dict = db_post.__dict__.copy()
    p_dict['votedBy'] = {}
    return p_dict

def vote_post(db: Session, user_id: str, post_id: str, vote_type: str):
    # Check if vote exists
    vote = db.query(models.Vote).filter(models.Vote.user_id == user_id, models.Vote.post_id == post_id).first()

    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        return None

    if vote:
        if vote.vote_type == vote_type:
            # Remove vote (toggle off)
            db.delete(vote)
            if vote_type == 'up':
                post.upvotes = max(0, post.upvotes - 1)
            else:
                post.downvotes = max(0, post.downvotes - 1)
        else:
            # Change vote
            if vote.vote_type == 'up':
                post.upvotes = max(0, post.upvotes - 1)
                post.downvotes += 1
            else:
                post.downvotes = max(0, post.downvotes - 1)
                post.upvotes += 1
            vote.vote_type = vote_type
    else:
        # New vote
        new_vote = models.Vote(user_id=user_id, post_id=post_id, vote_type=vote_type)
        db.add(new_vote)
        if vote_type == 'up':
            post.upvotes += 1
        else:
            post.downvotes += 1

    db.commit()
    return post

def report_post(db: Session, post_id: str):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if post:
        post.reports += 1
        db.commit()
        db.refresh(post)
    return post

def get_chats(db: Session, city: str = None):
    query = db.query(models.ChatMessage)
    if city:
        query = query.filter(models.ChatMessage.city == city)
    return query.order_by(models.ChatMessage.timestamp).all() # Oldest first usually for chat logs? Or handle in frontend.

def create_chat(db: Session, chat: schemas.ChatMessageCreate):
    db_chat = models.ChatMessage(
        id=chat.id if chat.id else uuid.uuid4().hex,
        sender=chat.sender,
        senderId=chat.senderId,
        text=chat.text,
        timestamp=chat.timestamp,
        city=chat.city
    )
    db.add(db_chat)
    db.commit()
    db.refresh(db_chat)
    return db_chat
