import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Flag } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StartingGrid = ({ year, round }) => {
  const [loading, setLoading] = useState(false);
  const [grid, setGrid] = useState([]);

  useEffect(() => {
    if (year && round) {
      fetchStartingGrid();
    }
  }, [year, round]);

  const fetchStartingGrid = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/starting-grid/${year}/${round}`);
      setGrid(response.data.grid);
    } catch (error) {
      console.error("Error fetching starting grid:", error);
      toast.error("Failed to load starting grid");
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

  // Split grid into two columns
  const leftColumn = grid.filter((_, idx) => idx % 2 === 0);
  const rightColumn = grid.filter((_, idx) => idx % 2 === 1);

  return (
    <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white text-2xl flex items-center gap-2" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
          <Flag className="w-6 h-6 text-red-500" />
          Starting Grid
        </CardTitle>
        <p className="text-gray-400 text-sm mt-2">Race formation lap positions</p>
      </CardHeader>
      <CardContent>
        <div className="max-w-4xl mx-auto">
          {/* Grid visualization */}
          <div className="relative">
            {/* Track lines */}
            <div className="absolute inset-0 flex justify-center">
              <div className="w-px bg-red-600/30 h-full"></div>
            </div>
            <div className="absolute left-0 right-0 top-0 h-px bg-red-600/50"></div>

            {/* Grid positions */}
            <div className="grid grid-cols-2 gap-8 py-8 relative">
              {/* Left column */}
              <div className="space-y-6">
                {leftColumn.map((driver, idx) => (
                  <div
                    key={driver.position}
                    data-testid={`grid-pos-${driver.position}`}
                    className="relative"
                    style={{
                      animationDelay: `${idx * 0.1}s`
                    }}
                  >
                    <div 
                      className="bg-gradient-to-r from-black via-black/90 to-transparent p-4 rounded-l-lg border-2 border-r-0 hover:scale-105 transition-transform"
                      style={{
                        borderColor: `#${driver.teamColor}`
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <div 
                          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl"
                          style={{
                            backgroundColor: `#${driver.teamColor}`
                          }}
                        >
                          {driver.position}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-bold text-lg">{driver.driver}</p>
                          <p className="text-gray-400 text-sm">{driver.team}</p>
                        </div>
                        <div className="text-gray-500 font-mono text-sm">#{driver.driverNumber}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right column */}
              <div className="space-y-6">
                {rightColumn.map((driver, idx) => (
                  <div
                    key={driver.position}
                    data-testid={`grid-pos-${driver.position}`}
                    className="relative"
                    style={{
                      animationDelay: `${idx * 0.1}s`
                    }}
                  >
                    <div 
                      className="bg-gradient-to-l from-black via-black/90 to-transparent p-4 rounded-r-lg border-2 border-l-0 hover:scale-105 transition-transform"
                      style={{
                        borderColor: `#${driver.teamColor}`
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-gray-500 font-mono text-sm">#{driver.driverNumber}</div>
                        <div className="flex-1 text-right">
                          <p className="text-white font-bold text-lg">{driver.driver}</p>
                          <p className="text-gray-400 text-sm">{driver.team}</p>
                        </div>
                        <div 
                          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl"
                          style={{
                            backgroundColor: `#${driver.teamColor}`
                          }}
                        >
                          {driver.position}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StartingGrid;