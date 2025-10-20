import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, TrendingUp } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MLPredictions = ({ year, round, races }) => {
  const [loading, setLoading] = useState(false);
  const [podiumPrediction, setPodiumPrediction] = useState(null);
  const [tireStrategy, setTireStrategy] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState("VER");

  const predictPodium = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`${API}/predict-podium`, { year, round });
      setPodiumPrediction(response.data.prediction);
      toast.success("Podium prediction generated");
    } catch (error) {
      console.error("Error predicting podium:", error);
      toast.error("Failed to generate podium prediction");
    } finally {
      setLoading(false);
    }
  };

  const predictTireStrategy = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`${API}/predict-tire-strategy`, {
        driver: selectedDriver,
        year,
        round
      });
      setTireStrategy(response.data);
      toast.success("Tire strategy predicted");
    } catch (error) {
      console.error("Error predicting tire strategy:", error);
      toast.error("Failed to predict tire strategy");
    } finally {
      setLoading(false);
    }
  };

  const getTireColor = (compound) => {
    switch(compound) {
      case 'SOFT': return 'bg-red-600';
      case 'MEDIUM': return 'bg-yellow-600';
      case 'HARD': return 'bg-gray-300 text-black';
      case 'INTERMEDIATE': return 'bg-green-600';
      case 'WET': return 'bg-blue-600';
      default: return 'bg-gray-600';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Podium Prediction */}
      <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white text-xl flex items-center gap-2" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
            <Sparkles className="w-5 h-5 text-red-500" />
            Podium Prediction
          </CardTitle>
          <p className="text-gray-400 text-sm mt-2">
            ML model predicts the top 3 finishers
          </p>
        </CardHeader>
        <CardContent>
          <Button
            data-testid="predict-podium-btn"
            onClick={predictPodium}
            disabled={loading || !year || !round}
            className="w-full bg-red-600 hover:bg-red-700 text-white mb-6"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            Generate Prediction
          </Button>

          {podiumPrediction && (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-yellow-600/20 to-yellow-600/5 p-4 rounded-lg border border-yellow-600/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-yellow-500 font-semibold">1st Place</span>
                  <span className="text-3xl">🥇</span>
                </div>
                <p className="text-white text-2xl font-bold">{podiumPrediction.first}</p>
              </div>

              <div className="bg-gradient-to-r from-gray-400/20 to-gray-400/5 p-4 rounded-lg border border-gray-400/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-300 font-semibold">2nd Place</span>
                  <span className="text-3xl">🥈</span>
                </div>
                <p className="text-white text-2xl font-bold">{podiumPrediction.second}</p>
              </div>

              <div className="bg-gradient-to-r from-orange-600/20 to-orange-600/5 p-4 rounded-lg border border-orange-600/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-orange-400 font-semibold">3rd Place</span>
                  <span className="text-3xl">🥉</span>
                </div>
                <p className="text-white text-2xl font-bold">{podiumPrediction.third}</p>
              </div>

              <div className="flex items-center justify-between mt-4 p-3 bg-black/30 rounded">
                <span className="text-gray-400 text-sm">Confidence</span>
                <Badge className="bg-green-600">{(podiumPrediction.confidence * 100).toFixed(0)}%</Badge>
              </div>

              {podiumPrediction.note && (
                <p className="text-yellow-500 text-xs mt-2 italic">{podiumPrediction.note}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tire Strategy Prediction */}
      <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white text-xl flex items-center gap-2" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
            <TrendingUp className="w-5 h-5 text-red-500" />
            Tire Strategy
          </CardTitle>
          <p className="text-gray-400 text-sm mt-2">
            Optimal tire strategy prediction
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 mb-6">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Select Driver</label>
              <Select value={selectedDriver} onValueChange={setSelectedDriver}>
                <SelectTrigger data-testid="driver-strategy-select" className="bg-black/50 border-red-900/50 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-black border-red-900/50">
                  <SelectItem value="VER" className="text-white">VER - Verstappen</SelectItem>
                  <SelectItem value="HAM" className="text-white">HAM - Hamilton</SelectItem>
                  <SelectItem value="LEC" className="text-white">LEC - Leclerc</SelectItem>
                  <SelectItem value="NOR" className="text-white">NOR - Norris</SelectItem>
                  <SelectItem value="SAI" className="text-white">SAI - Sainz</SelectItem>
                  <SelectItem value="PER" className="text-white">PER - Perez</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              data-testid="predict-strategy-btn"
              onClick={predictTireStrategy}
              disabled={loading || !year || !round}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <TrendingUp className="w-4 h-4 mr-2" />
              )}
              Predict Strategy
            </Button>
          </div>

          {tireStrategy && (
            <div className="space-y-4">
              <div className="text-white font-semibold mb-3">
                Strategy for {tireStrategy.driver}
              </div>
              
              {tireStrategy.strategy.map((stint, idx) => (
                <div 
                  key={idx}
                  data-testid={`stint-${idx}`}
                  className="bg-black/30 p-4 rounded-lg border border-red-900/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Stint {stint.stint}</span>
                    <Badge className={getTireColor(stint.compound)}>
                      {stint.compound}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white text-lg font-semibold">{stint.laps} laps</span>
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between mt-4 p-3 bg-black/30 rounded">
                <span className="text-gray-400 text-sm">Confidence</span>
                <Badge className="bg-green-600">{(tireStrategy.confidence * 100).toFixed(0)}%</Badge>
              </div>

              {tireStrategy.note && (
                <p className="text-yellow-500 text-xs mt-2 italic">{tireStrategy.note}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MLPredictions;