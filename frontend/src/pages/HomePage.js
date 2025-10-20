import React, { useState, useEffect } from "react";
import axios from "axios";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trophy, Cloud, MapPin, TrendingUp, Flag } from "lucide-react";
import RaceSimulation from "../components/RaceSimulation";
import MLPredictions from "../components/MLPredictions";
import WeatherDisplay from "../components/WeatherDisplay";
import TrackInfo from "../components/TrackInfo";
import StartingGrid from "../components/StartingGrid";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HomePage = () => {
  const [seasons, setSeasons] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState(\"\");
  const [races, setRaces] = useState([]);
  const [selectedRace, setSelectedRace] = useState(\"\");
  const [raceResults, setRaceResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("results");

  useEffect(() => {
    fetchSeasons();
  }, []);

  useEffect(() => {
    if (selectedSeason) {
      fetchRaces(selectedSeason);
    }
  }, [selectedSeason]);

  useEffect(() => {
    if (selectedRace && selectedSeason) {
      if (activeTab === "results") {
        fetchRaceResults(selectedSeason, selectedRace);
      }
    }
  }, [selectedRace, selectedSeason, activeTab]);

  const fetchSeasons = async () => {
    try {
      const response = await axios.get(`${API}/seasons`);
      setSeasons(response.data.seasons);
      if (response.data.seasons.length > 0) {
        const latestSeason = response.data.seasons[response.data.seasons.length - 1];
        setSelectedSeason(latestSeason.toString());
      }
    } catch (error) {
      console.error("Error fetching seasons:", error);
      toast.error("Failed to load seasons");
    }
  };

  const fetchRaces = async (year) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/races/${year}`);
      setRaces(response.data.races);
      if (response.data.races.length > 0) {
        setSelectedRace(response.data.races[0].round.toString());
      }
    } catch (error) {
      console.error("Error fetching races:", error);
      toast.error("Failed to load races");
    } finally {
      setLoading(false);
    }
  };

  const fetchRaceResults = async (year, round) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/race-results/${year}/${round}`);
      setRaceResults(response.data.results);
    } catch (error) {
      console.error("Error fetching race results:", error);
      toast.error("Failed to load race results");
    } finally {
      setLoading(false);
    }
  };

  const selectedRaceInfo = races.find(r => r.round === selectedRace);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-red-950/10 to-black">
      {/* Header */}
      <header className="border-b border-red-900/30 backdrop-blur-md bg-black/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-2" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
                <span className="text-red-600">F1</span> Analytics Hub
              </h1>
              <p className="text-gray-400 text-sm">Historical Race Data & Advanced Analytics</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={selectedSeason?.toString()} onValueChange={(val) => setSelectedSeason(parseInt(val))}>
                <SelectTrigger data-testid="season-select" className="w-full sm:w-[150px] bg-black/50 border-red-900/50 text-white">
                  <SelectValue placeholder="Season" />
                </SelectTrigger>
                <SelectContent className="bg-black border-red-900/50">
                  {seasons.map(season => (
                    <SelectItem key={season} value={season.toString()} className="text-white">
                      {season}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedRace?.toString()} onValueChange={(val) => setSelectedRace(parseInt(val))}>
                <SelectTrigger data-testid="race-select" className="w-full sm:w-[250px] bg-black/50 border-red-900/50 text-white">
                  <SelectValue placeholder="Select Race" />
                </SelectTrigger>
                <SelectContent className="bg-black border-red-900/50 max-h-[300px]">
                  {races.map(race => (
                    <SelectItem key={race.round} value={race.round.toString()} className="text-white">
                      {race.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedRaceInfo && (
            <div className="mt-4 flex flex-wrap gap-2 items-center text-sm">
              <Badge variant="outline" className="border-red-600 text-red-500">
                <MapPin className="w-3 h-3 mr-1" />
                {selectedRaceInfo.location}, {selectedRaceInfo.country}
              </Badge>
              <Badge variant="outline" className="border-red-600 text-red-500">
                {selectedRaceInfo.date}
              </Badge>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-6 gap-2 bg-black/50 border border-red-900/30 p-2 mb-6">
            <TabsTrigger 
              data-testid="results-tab"
              value="results" 
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
            >
              <Trophy className="w-4 h-4 mr-2" />
              Results
            </TabsTrigger>
            <TabsTrigger 
              data-testid="simulation-tab"
              value="simulation" 
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Simulation
            </TabsTrigger>
            <TabsTrigger 
              data-testid="predictions-tab"
              value="predictions" 
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
            >
              ML Predictions
            </TabsTrigger>
            <TabsTrigger 
              data-testid="weather-tab"
              value="weather" 
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
            >
              <Cloud className="w-4 h-4 mr-2" />
              Weather
            </TabsTrigger>
            <TabsTrigger 
              data-testid="track-tab"
              value="track" 
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Track Info
            </TabsTrigger>
            <TabsTrigger 
              data-testid="grid-tab"
              value="grid" 
              className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
            >
              <Flag className="w-4 h-4 mr-2" />
              Starting Grid
            </TabsTrigger>
          </TabsList>

          <TabsContent value="results" className="mt-0">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-red-600" />
              </div>
            ) : (
              <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white text-2xl" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
                    Race Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-red-900/30">
                          <th className="py-3 px-4 text-red-500 font-semibold">Pos</th>
                          <th className="py-3 px-4 text-red-500 font-semibold">Driver</th>
                          <th className="py-3 px-4 text-red-500 font-semibold">Team</th>
                          <th className="py-3 px-4 text-red-500 font-semibold">Time</th>
                          <th className="py-3 px-4 text-red-500 font-semibold">Status</th>
                          <th className="py-3 px-4 text-red-500 font-semibold">Points</th>
                        </tr>
                      </thead>
                      <tbody>
                        {raceResults.map((result, idx) => (
                          <tr 
                            key={idx} 
                            data-testid={`result-row-${result.driver}`}
                            className="border-b border-red-900/10 hover:bg-red-950/20 transition-colors"
                          >
                            <td className="py-3 px-4 text-white font-bold">{result.position || '-'}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <span className="text-white font-semibold">{result.driver}</span>
                                <span className="text-gray-500 text-xs">#{result.driverNumber}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-gray-300">{result.team}</td>
                            <td className="py-3 px-4 text-gray-300 font-mono">{result.time || '-'}</td>
                            <td className="py-3 px-4">
                              <Badge 
                                variant="outline" 
                                className={result.status === 'Finished' ? 'border-green-600 text-green-500' : 'border-orange-600 text-orange-500'}
                              >
                                {result.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-white font-semibold">{result.points}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="simulation" className="mt-0">
            <RaceSimulation year={selectedSeason} round={selectedRace} />
          </TabsContent>

          <TabsContent value="predictions" className="mt-0">
            <MLPredictions year={selectedSeason} round={selectedRace} races={races} />
          </TabsContent>

          <TabsContent value="weather" className="mt-0">
            <WeatherDisplay year={selectedSeason} round={selectedRace} />
          </TabsContent>

          <TabsContent value="track" className="mt-0">
            <TrackInfo year={selectedSeason} round={selectedRace} />
          </TabsContent>

          <TabsContent value="grid" className="mt-0">
            <StartingGrid year={selectedSeason} round={selectedRace} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default HomePage;