from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import fastf1
import pandas as pd
import numpy as np
from functools import lru_cache

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure FastF1 cache
fastf1.Cache.enable_cache('/tmp/fastf1_cache')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Helper function to format lap time
def format_lap_time(seconds):
    if pd.isna(seconds) or seconds is None:
        return None
    try:
        seconds = float(seconds)
        minutes = int(seconds // 60)
        remaining_seconds = seconds % 60
        milliseconds = int((remaining_seconds % 1) * 1000)
        seconds_int = int(remaining_seconds)
        return f"{minutes}:{seconds_int:02d}.{milliseconds:03d}"
    except:
        return None

@api_router.get("/")
async def root():
    return {"message": "F1 Analytics API"}

@api_router.get("/seasons")
async def get_seasons():
    """Get available seasons from 2018 onwards"""
    current_year = datetime.now().year
    seasons = list(range(2018, current_year + 1))
    return {"seasons": seasons}

@api_router.get("/races/{year}")
async def get_races(year: int):
    """Get all races for a given year"""
    try:
        schedule = fastf1.get_event_schedule(year)
        races = []
        for idx, row in schedule.iterrows():
            if row['EventFormat'] != 'testing':
                races.append({
                    "round": int(row['RoundNumber']),
                    "name": row['EventName'],
                    "country": row['Country'],
                    "location": row['Location'],
                    "date": row['EventDate'].strftime('%Y-%m-%d') if pd.notna(row['EventDate']) else None
                })
        return {"year": year, "races": races}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/race-results/{year}/{round}")
async def get_race_results(year: int, round: int):
    """Get race results for a specific race"""
    try:
        session = fastf1.get_session(year, round, 'R')
        session.load()
        results = session.results
        
        race_results = []
        for idx, row in results.iterrows():
            race_results.append({
                "position": int(row['Position']) if pd.notna(row['Position']) else None,
                "driver": row['Abbreviation'],
                "driverNumber": str(row['DriverNumber']),
                "team": row['TeamName'],
                "time": format_lap_time(row['Time'].total_seconds()) if pd.notna(row['Time']) else None,
                "status": row['Status'],
                "points": float(row['Points']) if pd.notna(row['Points']) else 0
            })
        
        return {
            "year": year,
            "round": round,
            "results": race_results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/race-simulation/{year}/{round}")
async def get_race_simulation(year: int, round: int):
    """Get lap-by-lap position data for race simulation"""
    try:
        session = fastf1.get_session(year, round, 'R')
        session.load()
        
        drivers = session.drivers
        driver_info = []
        
        for driver in drivers:
            driver_data = session.get_driver(driver)
            if driver_data is not None:
                driver_info.append({
                    "abbreviation": driver,
                    "number": str(driver_data['DriverNumber']),
                    "fullName": driver_data['FullName'],
                    "teamName": driver_data['TeamName'],
                    "teamColor": driver_data['TeamColor']
                })
        
        # Get position data
        laps = session.laps
        total_laps = int(laps['LapNumber'].max())
        
        position_data = []
        for lap_num in range(1, total_laps + 1):
            lap_data = laps[laps['LapNumber'] == lap_num]
            lap_positions = {}
            
            for idx, row in lap_data.iterrows():
                if pd.notna(row['Position']):
                    lap_positions[row['Driver']] = int(row['Position'])
            
            position_data.append({
                "lap": lap_num,
                "positions": lap_positions
            })
        
        return {
            "year": year,
            "round": round,
            "totalLaps": total_laps,
            "drivers": driver_info,
            "positionData": position_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/weather/{year}/{round}")
async def get_weather(year: int, round: int):
    """Get weather data for a race"""
    try:
        session = fastf1.get_session(year, round, 'R')
        session.load()
        
        weather = session.weather_data
        
        if weather is None or weather.empty:
            return {"weather": []}
        
        # Get latest weather reading
        latest = weather.iloc[-1]
        
        weather_info = {
            "airTemp": float(latest['AirTemp']) if pd.notna(latest['AirTemp']) else None,
            "trackTemp": float(latest['TrackTemp']) if pd.notna(latest['TrackTemp']) else None,
            "humidity": float(latest['Humidity']) if pd.notna(latest['Humidity']) else None,
            "pressure": float(latest['Pressure']) if pd.notna(latest['Pressure']) else None,
            "windSpeed": float(latest['WindSpeed']) if pd.notna(latest['WindSpeed']) else None,
            "windDirection": float(latest['WindDirection']) if pd.notna(latest['WindDirection']) else None,
            "rainfall": bool(latest['Rainfall']) if pd.notna(latest['Rainfall']) else False
        }
        
        return {"year": year, "round": round, "weather": weather_info}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/track-info/{year}/{round}")
async def get_track_info(year: int, round: int):
    """Get track information"""
    try:
        session = fastf1.get_session(year, round, 'R')
        session.load()
        
        # Get event info
        event = session.event
        
        # Calculate most successful driver from results
        results = session.results
        most_successful = None
        if not results.empty and 'Position' in results.columns:
            winner = results[results['Position'] == 1]
            if not winner.empty:
                most_successful = winner.iloc[0]['Abbreviation']
        
        # Get circuit info
        circuit_info = session.get_circuit_info()
        
        track_info = {
            "name": event['EventName'],
            "location": event['Location'],
            "country": event['Country'],
            "circuitLength": None,
            "corners": None,
            "mostSuccessfulDriver": most_successful
        }
        
        # Try to extract circuit length from circuit info
        if circuit_info is not None:
            rotation = circuit_info.get('Rotation', None)
            if rotation is not None:
                track_info['corners'] = rotation
        
        return {"year": year, "round": round, "trackInfo": track_info}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/starting-grid/{year}/{round}")
async def get_starting_grid(year: int, round: int):
    """Get starting grid positions"""
    try:
        session = fastf1.get_session(year, round, 'R')
        session.load()
        
        results = session.results
        grid = []
        
        for idx, row in results.iterrows():
            grid.append({
                "position": int(row['GridPosition']) if pd.notna(row['GridPosition']) else None,
                "driver": row['Abbreviation'],
                "driverNumber": str(row['DriverNumber']),
                "team": row['TeamName'],
                "teamColor": row['TeamColor']
            })
        
        # Sort by grid position
        grid = sorted(grid, key=lambda x: x['position'] if x['position'] is not None else 999)
        
        return {"year": year, "round": round, "grid": grid}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/lap-times/{year}/{round}")
async def get_lap_times(year: int, round: int, driver: Optional[str] = None):
    """Get lap times for a race, optionally filtered by driver"""
    try:
        session = fastf1.get_session(year, round, 'R')
        session.load()
        
        laps = session.laps
        
        if driver:
            laps = laps[laps['Driver'] == driver]
        
        lap_times = []
        for idx, row in laps.iterrows():
            lap_time = None
            if pd.notna(row['LapTime']):
                lap_time = format_lap_time(row['LapTime'].total_seconds())
            
            lap_times.append({
                "lap": int(row['LapNumber']),
                "driver": row['Driver'],
                "lapTime": lap_time,
                "sector1Time": format_lap_time(row['Sector1Time'].total_seconds()) if pd.notna(row['Sector1Time']) else None,
                "sector2Time": format_lap_time(row['Sector2Time'].total_seconds()) if pd.notna(row['Sector2Time']) else None,
                "sector3Time": format_lap_time(row['Sector3Time'].total_seconds()) if pd.notna(row['Sector3Time']) else None,
                "compound": row['Compound'] if pd.notna(row['Compound']) else None
            })
        
        return {"year": year, "round": round, "lapTimes": lap_times}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/predict-podium")
async def predict_podium(data: Dict[str, Any]):
    """Mock ML prediction for podium - user will integrate their model later"""
    year = data.get('year')
    round_num = data.get('round')
    
    # Mock prediction - returns placeholder data
    return {
        "year": year,
        "round": round_num,
        "prediction": {
            "first": "VER",
            "second": "HAM",
            "third": "LEC",
            "confidence": 0.85,
            "note": "Mock prediction - integrate your trained model here"
        }
    }

@api_router.post("/predict-tire-strategy")
async def predict_tire_strategy(data: Dict[str, Any]):
    """Mock ML prediction for tire strategy - user will integrate their model later"""
    driver = data.get('driver')
    year = data.get('year')
    round_num = data.get('round')
    
    # Mock prediction - returns placeholder data
    return {
        "driver": driver,
        "year": year,
        "round": round_num,
        "strategy": [
            {"stint": 1, "compound": "SOFT", "laps": 15},
            {"stint": 2, "compound": "MEDIUM", "laps": 25},
            {"stint": 3, "compound": "HARD", "laps": 18}
        ],
        "confidence": 0.78,
        "note": "Mock prediction - integrate your trained model here"
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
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