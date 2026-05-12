# Fruit Seller FastAPI Backend

This is a simple FastAPI application to manage a fruit inventory. It uses a local `fruits.json` file as a database.

## Features
- List all fruits
- Get a single fruit by ID
- Create a new fruit
- Update fruit details
- Delete a fruit

## Setup and Running

1. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the server**:
   ```bash
   python main.py
   ```
   Or using uvicorn directly:
   ```bash
   uvicorn main:app --reload
   ```

3. **Access the API**:
   - API Base URL: `http://localhost:8000`
   - Interactive Swagger Docs: `http://localhost:8000/docs`
   - Redoc: `http://localhost:8000/redoc`

## Data Storage
The data is stored in `fruits.json` in the same directory. If the file doesn't exist, it will be created with initial sample data.
