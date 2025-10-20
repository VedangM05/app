import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Cloud, Thermometer, Droplets, Wind, Gauge } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const WeatherDisplay = ({ year, round }) => {
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    if (year && round) {
      fetchWeather();
    }
  }, [year, round]);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/weather/${year}/${round}`);
      setWeather(response.data.weather);
    } catch (error) {
      console.error("Error fetching weather:", error);
      toast.error("Failed to load weather data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!weather) {
    return (
      <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
        <CardContent className="py-8">
          <p className="text-center text-gray-400">No weather data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white text-2xl flex items-center gap-2" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
          <Cloud className="w-6 h-6 text-red-500" />
          Weather Conditions
        </CardTitle>
        <p className="text-gray-400 text-sm mt-2">Latest race weather data</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Air Temperature */}
          <div data-testid="air-temp" className="bg-gradient-to-br from-orange-600/20 to-orange-600/5 p-6 rounded-lg border border-orange-600/30">
            <div className="flex items-center justify-between mb-2">
              <Thermometer className="w-8 h-8 text-orange-500" />
              <span className="text-gray-400 text-sm">Air Temp</span>
            </div>
            <p className="text-white text-3xl font-bold">
              {weather.airTemp !== null ? `${weather.airTemp.toFixed(1)}°C` : 'N/A'}
            </p>
          </div>

          {/* Track Temperature */}
          <div data-testid="track-temp" className="bg-gradient-to-br from-red-600/20 to-red-600/5 p-6 rounded-lg border border-red-600/30">
            <div className="flex items-center justify-between mb-2">
              <Thermometer className="w-8 h-8 text-red-500" />
              <span className="text-gray-400 text-sm">Track Temp</span>
            </div>
            <p className="text-white text-3xl font-bold">
              {weather.trackTemp !== null ? `${weather.trackTemp.toFixed(1)}°C` : 'N/A'}
            </p>
          </div>

          {/* Humidity */}
          <div data-testid="humidity" className="bg-gradient-to-br from-blue-600/20 to-blue-600/5 p-6 rounded-lg border border-blue-600/30">
            <div className="flex items-center justify-between mb-2">
              <Droplets className="w-8 h-8 text-blue-500" />
              <span className="text-gray-400 text-sm">Humidity</span>
            </div>
            <p className="text-white text-3xl font-bold">
              {weather.humidity !== null ? `${weather.humidity.toFixed(0)}%` : 'N/A'}
            </p>
          </div>

          {/* Wind Speed */}
          <div data-testid="wind-speed" className="bg-gradient-to-br from-cyan-600/20 to-cyan-600/5 p-6 rounded-lg border border-cyan-600/30">
            <div className="flex items-center justify-between mb-2">
              <Wind className="w-8 h-8 text-cyan-500" />
              <span className="text-gray-400 text-sm">Wind Speed</span>
            </div>
            <p className="text-white text-3xl font-bold">
              {weather.windSpeed !== null ? `${weather.windSpeed.toFixed(1)} m/s` : 'N/A'}
            </p>
            {weather.windDirection !== null && (
              <p className="text-gray-400 text-sm mt-1">Direction: {weather.windDirection.toFixed(0)}°</p>
            )}
          </div>

          {/* Pressure */}
          <div data-testid="pressure" className="bg-gradient-to-br from-purple-600/20 to-purple-600/5 p-6 rounded-lg border border-purple-600/30">
            <div className="flex items-center justify-between mb-2">
              <Gauge className="w-8 h-8 text-purple-500" />
              <span className="text-gray-400 text-sm">Pressure</span>
            </div>
            <p className="text-white text-3xl font-bold">
              {weather.pressure !== null ? `${weather.pressure.toFixed(0)} hPa` : 'N/A'}
            </p>
          </div>

          {/* Rainfall */}
          <div data-testid="rainfall" className={`bg-gradient-to-br ${
            weather.rainfall ? 'from-blue-600/20 to-blue-600/5 border-blue-600/30' : 'from-gray-600/20 to-gray-600/5 border-gray-600/30'
          } p-6 rounded-lg border`}>
            <div className="flex items-center justify-between mb-2">
              <Cloud className="w-8 h-8 text-gray-400" />
              <span className="text-gray-400 text-sm">Rainfall</span>
            </div>
            <p className={`text-3xl font-bold ${
              weather.rainfall ? 'text-blue-500' : 'text-white'
            }`}>
              {weather.rainfall ? 'Yes' : 'No'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default WeatherDisplay;