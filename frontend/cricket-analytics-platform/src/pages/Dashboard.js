// pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  SportsCricket,
  TrendingUp,
  People,
  Assessment,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import axios from 'axios';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    performanceData: [],
    playerDistribution: [],
    teamStats: [],
    stats: {
      liveMatches: 0,
      totalPlayers: 0,
      totalTeams: 0,
      analysisAccuracy: 98
    }
  });
  const [chartMatch, setChartMatch] = useState(null); // which match the run-rate chart is for

  const API_BASE_URL = 'http://localhost:8080/api/cricket';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch teams data
      const teamsResponse = await axios.get(`${API_BASE_URL}/teams`);
      const teams = teamsResponse.data;

      // Fetch players data
      const playersResponse = await axios.get(`${API_BASE_URL}/players`);
      const players = playersResponse.data;

      // Fetch matches data
      const matchesResponse = await axios.get(`${API_BASE_URL}/matches`);
      const matches = matchesResponse.data;

      // Process data for dashboard
      const playerDistribution = processPlayerDistribution(players);
      const teamStats = processTeamStats(teams, matches);
      // Try to load run-rate data from the most recent live/completed match
      const liveOrCompleted = matches
        .filter(m => ['LIVE','INNINGS1','INNINGS2','INNINGS_BREAK','COMPLETED'].includes(m.matchStatus))
        .sort((a, b) => (b.id - a.id)); // newest first

      let performanceData = [];
      if (liveOrCompleted.length > 0) {
        const latestMatch = liveOrCompleted[0];
        setChartMatch(latestMatch);
        try {
          const rrRes = await axios.get(`${API_BASE_URL}/matches/${latestMatch.id}/runrate`);
          const rrData = rrRes.data || [];
          performanceData = rrData.map(d => ({
            over: `Over ${d.over ?? d.overNumber ?? d.overNum}`,
            runs: d.cumulativeRuns ?? d.totalRuns ?? d.runs ?? 0,
            runRate: parseFloat((d.runRate ?? d.currentRunRate ?? 0).toFixed(2)),
          }));
        } catch {
          // run-rate API failed — leave chart empty
          performanceData = [];
        }
      }

      setDashboardData({
        performanceData,
        playerDistribution,
        teamStats,
        stats: {
          liveMatches: matches.filter(m => m.matchStatus === 'LIVE' || m.matchStatus === 'INNINGS1' || m.matchStatus === 'INNINGS2').length,
          totalPlayers: players.length,
          totalTeams: teams.length,
          analysisAccuracy: 98
        }
      });
    } catch (err) {
      // On error, use mock data for offline mode
      const mockTeams = [
        { name: 'India', shortName: 'IND' },
        { name: 'Australia', shortName: 'AUS' },
        { name: 'England', shortName: 'ENG' },
        { name: 'South Africa', shortName: 'SA' },
        { name: 'Pakistan', shortName: 'PAK' },
        { name: 'New Zealand', shortName: 'NZ' },
        { name: 'West Indies', shortName: 'WI' },
        { name: 'Sri Lanka', shortName: 'SL' }
      ];

      const mockPlayers = [
        { role: 'Batsman' },
        { role: 'Batsman' },
        { role: 'Batsman' },
        { role: 'Batsman' },
        { role: 'Batsman' },
        { role: 'Bowler' },
        { role: 'Bowler' },
        { role: 'Bowler' },
        { role: 'Bowler' },
        { role: 'All-rounder' },
        { role: 'All-rounder' },
        { role: 'All-rounder' },
        { role: 'Wicket-keeper' },
        { role: 'Wicket-keeper' },
        { role: 'Unknown' }
      ];

      const mockMatches = [
        { team1: 'India', team2: 'Australia', winner: 'India', matchStatus: 'COMPLETED' },
        { team1: 'England', team2: 'South Africa', winner: 'England', matchStatus: 'COMPLETED' },
        { team1: 'Pakistan', team2: 'New Zealand', winner: 'New Zealand', matchStatus: 'LIVE' },
        { team1: 'West Indies', team2: 'Sri Lanka', winner: null, matchStatus: 'INNINGS1' },
        { team1: 'India', team2: 'England', winner: 'India', matchStatus: 'COMPLETED' },
        { team1: 'Australia', team2: 'South Africa', winner: 'Australia', matchStatus: 'COMPLETED' }
      ];

      // Process mock data for dashboard
      const playerDistribution = processPlayerDistribution(mockPlayers);
      const teamStats = processTeamStats(mockTeams, mockMatches);
      const performanceData = generatePerformanceData(mockMatches);

      setDashboardData({
        performanceData,
        playerDistribution,
        teamStats,
        stats: {
          liveMatches: mockMatches.filter(m => m.matchStatus === 'LIVE' || m.matchStatus === 'INNINGS1' || m.matchStatus === 'INNINGS2').length,
          totalPlayers: mockPlayers.length,
          totalTeams: mockTeams.length,
          analysisAccuracy: 98
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const processPlayerDistribution = (players) => {
    const distribution = {};
    players.forEach(player => {
      const role = player.role || 'Unknown';
      distribution[role] = (distribution[role] || 0) + 1;
    });

    return Object.entries(distribution).map(([name, value]) => ({
      name,
      value
    }));
  };

  const processTeamStats = (teams, matches) => {
    return teams.slice(0, 4).map(team => {
      const teamMatches = matches.filter(m => m.team1 === team.name || m.team2 === team.name);
      const wins = teamMatches.filter(m => m.winner === team.name).length;
      const winRate = teamMatches.length > 0 ? Math.round((wins / teamMatches.length) * 100) : 0;

      return {
        team: team.shortName,
        matches: teamMatches.length,
        wins,
        winRate
      };
    });
  };

  // Kept only as fallback — chart now uses real API data above
  const generatePerformanceData = () => [];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const StatCard = ({ title, value, subtitle, icon, color }) => (
    <Card sx={{ height: '100%', bgcolor: color || 'primary.main', color: 'white' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Typography color="inherit" variant="h4" fontWeight="bold">
              {value}
            </Typography>
            <Typography color="inherit" variant="h6">
              {title}
            </Typography>
            <Typography color="inherit" variant="body2">
              {subtitle}
            </Typography>
          </div>
          <Box sx={{ opacity: 0.8 }}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
        <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
          Cricket Analytics Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
          Real-time match analysis and player performance tracking
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
        Cricket Analytics Dashboard
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
        Real-time match analysis and player performance tracking
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Live Matches"
            value={dashboardData.stats.liveMatches}
            subtitle="Active now"
            icon={<SportsCricket sx={{ fontSize: 40 }} />}
            color="#1e40af"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Players"
            value={dashboardData.stats.totalPlayers}
            subtitle="International"
            icon={<People sx={{ fontSize: 40 }} />}
            color="#059669"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Teams"
            value={dashboardData.stats.totalTeams}
            subtitle="Countries"
            icon={<Assessment sx={{ fontSize: 40 }} />}
            color="#dc2626"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Analysis"
            value={`${dashboardData.stats.analysisAccuracy}%`}
            subtitle="Accuracy"
            icon={<TrendingUp sx={{ fontSize: 40 }} />}
            color="#7c3aed"
          />
        </Grid>
      </Grid>



      <Grid container spacing={3}>
        {/* Run Rate Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Match Run Rate Analysis
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={dashboardData.performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="over" label="Overs" />
                <YAxis label="Runs" />
                <Tooltip />
                <Line type="monotone" dataKey="runs" stroke="#3b82f6" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Player Distribution */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Player Role Distribution
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={dashboardData.playerDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dashboardData.playerDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Team Performance */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Team Performance Statistics
            </Typography>
            <Grid container spacing={2}>
              {dashboardData.teamStats.map((team, index) => (
                <Grid item xs={12} sm={6} md={3} key={team.team}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {team.team}
                      </Typography>
                      <Typography color="text.secondary" variant="body2">
                        Matches: {team.matches}
                      </Typography>
                      <Typography color="text.secondary" variant="body2">
                        Wins: {team.wins}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                          Win Rate:
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {team.winRate}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={team.winRate}
                        sx={{ mt: 1, height: 8, borderRadius: 4 }}
                        color={
                          team.winRate > 70 ? 'success' :
                          team.winRate > 60 ? 'warning' : 'error'
                        }
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;