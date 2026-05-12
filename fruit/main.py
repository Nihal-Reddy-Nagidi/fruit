from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from fastapi.middleware.cors import CORSMiddleware
import json
import os

app = FastAPI(
    title="🍎 Fruit Seller Management System",
    description="""
    Welcome to the **Fruit Seller API**. 
    This system allows you to manage your fruit inventory in real-time.
    
    ### Features:
    * **List all fruits** available in the shop.
    * **Add new fruits** to your catalog.
    * **Update prices** dynamically.
    * **Delete items** when they are out of season.
    
    *Data is persisted in a local JSON file.*
    """,
    version="1.0.0"
)

# Add CORS middleware
origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# JSON File path
DB_FILE = "fruits.json"

# Fruit Model
class Fruit(BaseModel):
    id: int
    name: str
    price: float
    available: bool = True

# Helper to load data
def load_fruits():
    if not os.path.exists(DB_FILE):
        initial_data = [
            {"id": 1, "name": "Apple 🍎", "price": 0.5, "available": True},
            {"id": 2, "name": "Banana 🍌", "price": 0.2, "available": True},
            {"id": 3, "name": "Kiwi 🥝", "price": 0.8, "available": True},
            {"id": 4, "name": "Orange 🍊", "price": 0.6, "available": True},
            {"id": 5, "name": "Mango 🥭", "price": 1.5, "available": True}
        ]
        with open(DB_FILE, "w") as f:
            json.dump(initial_data, f, indent=4)
        return initial_data
    with open(DB_FILE, "r") as f:
        return json.load(f)

# Helper to save data
def save_fruits(fruits):
    with open(DB_FILE, "w") as f:
        json.dump(fruits, f, indent=4)

# CRUD Operations

@app.get("/fruits", response_model=List[Fruit])
def get_fruits():
    """Return all available fruits."""
    return load_fruits()

@app.get("/fruits/{fruit_id}", response_model=Fruit)
def get_fruit(fruit_id: int):
    """Return a specific fruit by ID."""
    fruits = load_fruits()
    fruit = next((f for f in fruits if f["id"] == fruit_id), None)
    if not fruit:
        raise HTTPException(status_code=404, detail="Fruit not found")
    return fruit

@app.post("/fruits", response_model=Fruit)
def create_fruit(fruit: Fruit):
    """Add a new fruit."""
    fruits = load_fruits()
    if any(f["id"] == fruit.id for f in fruits):
        raise HTTPException(status_code=400, detail="Fruit ID already exists")
    fruits.append(fruit.dict())
    save_fruits(fruits)
    return fruit

@app.put("/fruits/{fruit_id}", response_model=Fruit)
def update_fruit(fruit_id: int, updated_fruit: Fruit):
    """Update an existing fruit's details."""
    fruits = load_fruits()
    for i, f in enumerate(fruits):
        if f["id"] == fruit_id:
            fruits[i] = updated_fruit.dict()
            save_fruits(fruits)
            return updated_fruit
    raise HTTPException(status_code=404, detail="Fruit not found")

@app.delete("/fruits/{fruit_id}")
def delete_fruit(fruit_id: int):
    """Delete a fruit from the inventory."""
    fruits = load_fruits()
    new_fruits = [f for f in fruits if f["id"] != fruit_id]
    if len(new_fruits) == len(fruits):
        raise HTTPException(status_code=404, detail="Fruit not found")
    save_fruits(new_fruits)
    return {"message": "Fruit deleted successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
