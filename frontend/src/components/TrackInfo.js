import React, { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, MapPin, Trophy, TrendingUp } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TrackInfo = ({ year, round }) => {
  const [loading, setLoading] = useState(false);
  const [trackInfo, setTrackInfo] = useState(null);

  useEffect(() => {
    if (year && round) {
      fetchTrackInfo();
    }
  }, [year, round]);

  const fetchTrackInfo = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/track-info/${year}/${round}`);
      setTrackInfo(response.data.trackInfo);
    } catch (error) {
      console.error("Error fetching track info:", error);
      toast.error("Failed to load track information");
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

  if (!trackInfo) {
    return (
      <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
        <CardContent className="py-8">
          <p className="text-center text-gray-400">No track information available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-black/50 border-red-900/30 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white text-2xl flex items-center gap-2" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
          <MapPin className="w-6 h-6 text-red-500" />
          Track Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Track Name */}
          <div className="bg-gradient-to-r from-red-600/20 to-red-600/5 p-6 rounded-lg border border-red-600/30">
            <h3 className="text-red-500 text-sm font-semibold mb-2">CIRCUIT NAME</h3>
            <p className="text-white text-3xl font-bold">{trackInfo.name}</p>
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div data-testid="track-location" className="bg-black/30 p-6 rounded-lg border border-red-900/20">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-red-500" />
                <span className="text-red-500 text-sm font-semibold">LOCATION</span>
              </div>
              <p className="text-white text-xl font-semibold">{trackInfo.location}</p>
              <p className="text-gray-400 text-sm mt-1">{trackInfo.country}</p>
            </div>

            {trackInfo.mostSuccessfulDriver && (
              <div data-testid="most-successful-driver" className="bg-black/30 p-6 rounded-lg border border-red-900/20">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="text-red-500 text-sm font-semibold">RACE WINNER</span>
                </div>
                <p className="text-white text-xl font-semibold">{trackInfo.mostSuccessfulDriver}</p>
                <p className="text-gray-400 text-sm mt-1">{year}</p>
              </div>
            )}
          </div>

          {/* Circuit Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trackInfo.circuitLength && (
              <div data-testid="circuit-length" className="bg-gradient-to-br from-blue-600/20 to-blue-600/5 p-6 rounded-lg border border-blue-600/30">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-400 text-sm">Circuit Length</span>
                </div>
                <p className="text-white text-2xl font-bold">{trackInfo.circuitLength} km</p>
              </div>
            )}

            {trackInfo.corners && (
              <div data-testid="corners-count" className="bg-gradient-to-br from-purple-600/20 to-purple-600/5 p-6 rounded-lg border border-purple-600/30">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-purple-500" />
                  <span className="text-gray-400 text-sm">Number of Corners</span>
                </div>
                <p className="text-white text-2xl font-bold">{trackInfo.corners}</p>
              </div>
            )}
          </div>

          {!trackInfo.circuitLength && !trackInfo.corners && (
            <div className="bg-black/30 p-6 rounded-lg border border-red-900/20 text-center">
              <p className="text-gray-400 text-sm">Additional circuit details not available for this race</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default TrackInfo;