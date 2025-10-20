import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RaceSimulation = ({ year, round }) => {
  const [loading, setLoading] = useState(false);
  const [simulationData, setSimulationData] = useState(null);
  const [selectedDrivers, setSelectedDrivers] = useState([]);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (year && round) {
      fetchSimulationData();
    }
  }, [year, round]);

  useEffect(() => {
    if (simulationData && selectedDrivers.length > 0) {
      prepareChartData();
    }
  }, [selectedDrivers, simulationData]);

  const fetchSimulationData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/race-simulation/${year}/${round}`);
      setSimulationData(response.data);
      // Auto-select top 3 drivers
      if (response.data.drivers.length > 0) {
        setSelectedDrivers(response.data.drivers.slice(0, 3).map(d => d.abbreviation));
      }
    } catch (error) {
      console.error("Error fetching simulation data:", error);
      toast.error("Failed to load race simulation");
    } finally {
      setLoading(false);
    }
  };

  const prepareChartData = () => {
    if (!simulationData) return;

    const data = simulationData.positionData.map(lapData => {
      const point = { lap: lapData.lap };
      selectedDrivers.forEach(driver => {
        point[driver] = lapData.positions[driver] || null;
      });
      return point;
    });

    setChartData(data);
  };

  const toggleDriver = (driverAbbr) => {
    setSelectedDrivers(prev => {
      if (prev.includes(driverAbbr)) {
        return prev.filter(d => d !== driverAbbr);
      } else {
        return [...prev, driverAbbr];
      }
    });
  };

  const getDriverColor = (abbr) => {
    const driver = simulationData?.drivers.find(d => d.abbreviation === abbr);
    return driver ? `#${driver.teamColor}` : '#ff0000';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!simulationData) {
    return (
      <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
        <CardContent className="py-8">
          <p className="text-center text-gray-400">Select a race to view simulation</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-2xl" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
            Race Position Simulation
          </CardTitle>
          <Button 
            data-testid="refresh-simulation-btn"
            onClick={fetchSimulationData}
            variant="outline" 
            size="sm"
            className="border-red-600 text-red-500 hover:bg-red-600 hover:text-white"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-gray-400 text-sm mt-2">Total Laps: {simulationData.totalLaps}</p>
      </CardHeader>
      <CardContent>
        {/* Driver Selection Buttons */}
        <div className="mb-6">
          <p className="text-red-500 font-semibold mb-3">Select Drivers to Track:</p>
          <div className="flex flex-wrap gap-2">
            {simulationData.drivers.map(driver => (
              <Button
                key={driver.abbreviation}
                data-testid={`driver-btn-${driver.abbreviation}`}
                onClick={() => toggleDriver(driver.abbreviation)}
                variant={selectedDrivers.includes(driver.abbreviation) ? "default" : "outline"}
                className={`transition-all ${
                  selectedDrivers.includes(driver.abbreviation)
                    ? 'bg-red-600 text-white hover:bg-red-700 border-red-600'
                    : 'border-red-900/50 text-gray-300 hover:border-red-600 hover:text-red-500'
                }`}
                style={{
                  backgroundColor: selectedDrivers.includes(driver.abbreviation) ? `#${driver.teamColor}` : 'transparent',
                  borderColor: `#${driver.teamColor}`
                }}
              >
                <span className="font-bold mr-1">{driver.number}</span>
                {driver.abbreviation}
              </Button>
            ))}
          </div>
        </div>

        {/* Chart */}
        {selectedDrivers.length > 0 ? (
          <div className="bg-black/30 p-4 rounded-lg border border-red-900/20">
            <ResponsiveContainer width="100%" height={500}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f0e0e" />
                <XAxis 
                  dataKey="lap" 
                  stroke="#dc2626"
                  label={{ value: 'Lap', position: 'insideBottom', offset: -5, fill: '#dc2626' }}
                />
                <YAxis 
                  reversed
                  domain={[1, 20]}
                  stroke="#dc2626"
                  label={{ value: 'Position', angle: -90, position: 'insideLeft', fill: '#dc2626' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #dc2626', borderRadius: '8px' }}
                  labelStyle={{ color: '#dc2626' }}
                />
                <Legend wrapperStyle={{ color: '#ffffff' }} />
                {selectedDrivers.map(driver => (
                  <Line
                    key={driver}
                    type="monotone"
                    dataKey={driver}
                    stroke={getDriverColor(driver)}
                    strokeWidth={3}
                    dot={{ r: 2 }}
                    activeDot={{ r: 6 }}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="bg-black/30 p-8 rounded-lg border border-red-900/20 text-center">
            <p className="text-gray-400">Select drivers above to view their position changes</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RaceSimulation;