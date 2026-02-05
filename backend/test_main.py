from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database import Base
from backend.main import app, get_db

# Setup test DB
SQLALCHEMY_DATABASE_URL = "sqlite://"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

def test_read_main():
    response = client.get("/api/posts")
    assert response.status_code == 200
    assert response.json() == []

def test_create_user():
    user_data = {
        "userId": "testuser1",
        "username": "TestUser",
        "avatar": "test",
        "city": "TestCity",
        "onboarded": True,
        "joinedAt": 1234567890
    }
    response = client.post("/api/users", json=user_data)
    assert response.status_code == 200
    assert response.json()["userId"] == "testuser1"

def test_create_post():
    # First ensure user exists (foreign key)
    user_data = {
        "userId": "testuser2",
        "username": "TestUser2",
        "avatar": "test",
        "city": "TestCity",
        "onboarded": True,
        "joinedAt": 1234567890
    }
    client.post("/api/users", json=user_data)

    post_data = {
        "id": "post1",
        "city": "TestCity",
        "author": "TestUser2",
        "authorId": "testuser2",
        "text": "Hello World",
        "category": "General",
        "timestamp": 1234567890
    }
    response = client.post("/api/posts", json=post_data)
    assert response.status_code == 200
    assert response.json()["text"] == "Hello World"
    assert response.json()["votedBy"] == {}

def test_vote_post():
    # Create user and post first
    user_data = {
        "userId": "testuser3",
        "username": "TestUser3",
        "avatar": "test",
        "city": "TestCity",
        "onboarded": True,
        "joinedAt": 1234567890
    }
    client.post("/api/users", json=user_data)

    post_data = {
        "id": "post2",
        "city": "TestCity",
        "author": "TestUser3",
        "authorId": "testuser3",
        "text": "Hello World",
        "category": "General",
        "timestamp": 1234567890
    }
    client.post("/api/posts", json=post_data)

    vote_data = {
        "userId": "testuser3",
        "vote_type": "up"
    }
    response = client.post("/api/posts/post2/vote", json=vote_data)
    assert response.status_code == 200
    assert response.json()["upvotes"] == 1
    assert response.json()["votedBy"] == {"testuser3": "up"}
