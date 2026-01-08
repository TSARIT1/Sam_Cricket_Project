import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Button,
} from '@mui/material';
import {
  SportsCricket,
  Timeline,
  PieChart,
  BarChart,
  Map,
  Refresh,
} from '@mui/icons-material';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart as RechartsPie,
  Pie,
  Cell,
  BarChart as RechartsBar,
  Bar,
} from 'recharts';
import axios from 'axios';

// Mock data for offline mode
const mockMatches = [
  {
    id: 1,
    team1: { name: 'India', shortName: 'IND' },
    team2: { name: 'Australia', shortName: 'AUS' },
    matchDate: '2024-01-15T10:00:00Z',
    venue: 'Melbourne Cricket Ground',
    matchStatus: 'COMPLETED'
  },
  {
    id: 2,
    team1: { name: 'England', shortName: 'ENG' },
    team2: { name: 'South Africa', shortName: 'SA' },
    matchDate: '2024-01-20T14:30:00Z',
    venue: 'Lord\'s Cricket Ground',
    matchStatus: 'LIVE'
  },
  {
    id: 3,
    team1: { name: 'Pakistan', shortName: 'PAK' },
    team2: { name: 'New Zealand', shortName: 'NZ' },
    matchDate: '2024-01-25T11:00:00Z',
    venue: 'Eden Park',
    matchStatus: 'COMPLETED'
  }
];

const mockRunRateData = [
  { over: 1, runRate: 6.5, requiredRate: 8.2 },
  { over: 2, runRate: 7.2, requiredRate: 8.1 },
  { over: 3, runRate: 6.8, requiredRate: 8.3 },
  { over: 4, runRate: 7.5, requiredRate: 8.0 },
  { over: 5, runRate: 7.1, requiredRate: 8.2 },
  { over: 6, runRate: 6.9, requiredRate: 8.4 },
  { over: 7, runRate: 7.3, requiredRate: 8.1 },
  { over: 8, runRate: 7.6, requiredRate: 7.9 },
  { over: 9, runRate: 7.4, requiredRate: 8.0 },
  { over: 10, runRate: 7.2, requiredRate: 8.1 }
];

const mockPartnershipData = [
  { partnership: 'Rohit Sharma & KL Rahul', runs: 120, balls: 85, runRate: 8.47, balls: 85 },
  { partnership: 'Virat Kohli & MS Dhoni', runs: 95, balls: 72, runRate: 7.92, balls: 72 },
  { partnership: 'Steve Smith & David Warner', runs: 110, balls: 78, runRate: 8.46, balls: 78 },
  { partnership: 'Joe Root & Ben Stokes', runs: 85, balls: 65, runRate: 7.85, balls: 65 }
];

const mockBowlingAnalysis = [
  { bowler: 'Jasprit Bumrah', overs: 4.0, maidens: 0, runs: 28, wickets: 3, economy: 7.0 },
  { bowler: 'Mohammed Shami', overs: 4.0, maidens: 0, runs: 32, wickets: 2, economy: 8.0 },
  { bowler: 'Ravindra Jadeja', overs: 4.0, maidens: 1, runs: 24, wickets: 1, economy: 6.0 },
  { bowler: 'Pat Cummins', overs: 4.0, maidens: 0, runs: 35, wickets: 2, economy: 8.75 },
  { bowler: 'Mitchell Starc', overs: 4.0, maidens: 0, runs: 38, wickets: 1, economy: 9.5 }
];

const mockBallByBallData = [
  { over: 1, ball: 1, runs: 4, batsman: { displayName: 'Rohit Sharma' }, bowler: { displayName: 'Pat Cummins' }, isWicket: false, commentary: 'Beautiful cover drive for four!' },
  { over: 1, ball: 2, runs: 1, batsman: { displayName: 'KL Rahul' }, bowler: { displayName: 'Pat Cummins' }, isWicket: false, commentary: 'Pushed to mid-off for a single' },
  { over: 1, ball: 3, runs: 0, batsman: { displayName: 'Rohit Sharma' }, bowler: { displayName: 'Pat Cummins' }, isWicket: false, commentary: 'Defended solidly back to the bowler' },
  { over: 1, ball: 4, runs: 6, batsman: { displayName: 'Rohit Sharma' }, bowler: { displayName: 'Pat Cummins' }, isWicket: false, commentary: 'Massive six over long-on!' },
  { over: 1, ball: 5, runs: 2, batsman: { displayName: 'Rohit Sharma' }, bowler: { displayName: 'Pat Cummins' }, isWicket: false, commentary: 'Driven through the covers for two' },
  { over: 1, ball: 6, runs: 0, batsman: { displayName: 'Rohit Sharma' }, bowler: { displayName: 'Pat Cummins' }, isWicket: true, commentary: 'OUT! Caught at slip! What a start!' }
];

const MatchAnalysis = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedMatch, setSelectedMatch] = useState('');
  const [overRange, setOverRange] = useState([0, 50]);
  const [matches, setMatches] = useState([]);
  const [runRateData, setRunRateData] = useState([]);
  const [partnershipData, setPartnershipData] = useState([]);
  const [bowlingAnalysis, setBowlingAnalysis] = useState([]);
  const [ballByBallData, setBallByBallData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch matches on component mount
  useEffect(() => {
    fetchMatches();
  }, []);

  // Fetch analysis data when match or tab changes
  useEffect(() => {
    if (selectedMatch) {
      fetchAnalysisData();
    }
  }, [selectedMatch, activeTab, overRange]);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/cricket/matches');
      setMatches(response.data);
      if (response.data.length > 0) {
        setSelectedMatch(response.data[0].id);
      }
    } catch (err) {
      console.error('Error fetching matches:', err);
      // Fallback to mock data for offline mode
      setMatches(mockMatches);
      if (mockMatches.length > 0) {
        setSelectedMatch(mockMatches[0].id);
      }
      setError('Backend server not available. Using demo data instead.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalysisData = async () => {
    if (!selectedMatch) return;

    try {
      setLoading(true);
      setError('');

      const analysisRequest = {
        matchId: selectedMatch,
        startOver: overRange[0],
        endOver: overRange[1],
        analysisType: getAnalysisType(activeTab)
      };

      switch (activeTab) {
        case 0: // Run Rate
          try {
            const runRateResponse = await axios.post('/api/cricket/matches/analysis/run-rate', analysisRequest);
            setRunRateData(runRateResponse.data);
          } catch (err) {
            console.error('Error fetching run rate data:', err);
            setRunRateData(mockRunRateData);
          }
          break;

        case 1: // Partnerships
          try {
            const partnershipResponse = await axios.post('/api/cricket/matches/analysis/partnerships', analysisRequest);
            setPartnershipData(partnershipResponse.data);
          } catch (err) {
            console.error('Error fetching partnership data:', err);
            setPartnershipData(mockPartnershipData);
          }
          break;

        case 2: // Bowling
          try {
            const bowlingResponse = await axios.post('/api/cricket/matches/analysis/bowling', analysisRequest);
            setBowlingAnalysis(bowlingResponse.data);
          } catch (err) {
            console.error('Error fetching bowling data:', err);
            setBowlingAnalysis(mockBowlingAnalysis);
          }
          break;

        case 4: // Ball by Ball
          try {
            const ballByBallResponse = await axios.post('/api/cricket/matches/analysis/ball-by-ball', analysisRequest);
            setBallByBallData(ballByBallResponse.data);
          } catch (err) {
            console.error('Error fetching ball-by-ball data:', err);
            setBallByBallData(mockBallByBallData);
          }
          break;

        default:
          break;
      }
    } catch (err) {
      setError('Failed to fetch analysis data');
      console.error('Error fetching analysis data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getAnalysisType = (tabIndex) => {
    switch (tabIndex) {
      case 0: return 'run-rate';
      case 1: return 'partnerships';
      case 2: return 'bowling';
      case 4: return 'ball-by-ball';
      default: return 'general';
    }
  };

  const getBallColor = (ball) => {
    // Determine ball type based on runs and wicket
    if (ball.isWicket) return '#dc2626';
    if (ball.runs === 4) return '#10b981';
    if (ball.runs === 6) return '#059669';
    if (ball.runs === 0) return '#6b7280';
    return '#3b82f6';
  };

  const getBallType = (ball) => {
    if (ball.isWicket) return 'wicket';
    if (ball.runs === 4) return 'boundary';
    if (ball.runs === 6) return 'six';
    if (ball.runs === 0) return 'dot';
    return 'normal';
  };

  const getBatsmanName = (ball) => {
    return ball.batsman ? ball.batsman.displayName || `${ball.batsman.firstName} ${ball.batsman.lastName}` : 'Unknown';
  };

  const getBowlerName = (ball) => {
    return ball.bowler ? ball.bowler.displayName || `${ball.bowler.firstName} ${ball.bowler.lastName}` : 'Unknown';
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleRefresh = () => {
    fetchAnalysisData();
  };

  if (loading && matches.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Box>
          <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
            Match Analysis
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Deep dive into match statistics and performance metrics
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={handleRefresh}
          disabled={loading}
        >
          Refresh Data
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Match Selection */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Select Match</InputLabel>
              <Select
                value={selectedMatch}
                label="Select Match"
                onChange={(e) => setSelectedMatch(e.target.value)}
                disabled={loading}
              >
                {matches.map(match => (
                  <MenuItem key={match.id} value={match.id}>
                    {match.team1?.name} vs {match.team2?.name} - {new Date(match.matchDate).toLocaleDateString()}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography gutterBottom>Over Range: {overRange[0]} - {overRange[1]}</Typography>
            <Slider
              value={overRange}
              onChange={(e, newValue) => setOverRange(newValue)}
              valueLabelDisplay="auto"
              min={0}
              max={50}
              disabled={loading}
            />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab icon={<Timeline />} label="Run Rate" />
          <Tab icon={<BarChart />} label="Partnerships" />
          <Tab icon={<PieChart />} label="Bowling" />
          <Tab icon={<Map />} label="Field Analysis" />
          <Tab icon={<SportsCricket />} label="Ball by Ball" />
        </Tabs>
      </Paper>

      {loading && activeTab !== 3 && ( // Don't show loader for Field Analysis tab as it's placeholder
        <Box display="flex" justifyContent="center" my={3}>
          <CircularProgress />
        </Box>
      )}

      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3, height: 400 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Run Rate Analysis
              </Typography>
              {runRateData.length > 0 ? (
                <ResponsiveContainer width="100%" height="90%">
                  <LineChart data={runRateData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="over" 
                      label={{ value: 'Overs', position: 'insideBottom', offset: -5 }} 
                    />
                    <YAxis 
                      label={{ value: 'Run Rate', angle: -90, position: 'insideLeft' }} 
                    />
                    <Tooltip 
                      formatter={(value) => [value.toFixed(2), 'Run Rate']}
                      labelFormatter={(label) => `Over: ${label}`}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="runRate" 
                      stroke="#3b82f6" 
                      strokeWidth={3} 
                      name="Current RR" 
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="requiredRate" 
                      stroke="#dc2626" 
                      strokeWidth={2} 
                      name="Required RR" 
                      strokeDasharray="5 5"
                      dot={{ fill: '#dc2626', strokeWidth: 2, r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="90%">
                  <Typography color="text.secondary">
                    No run rate data available for the selected match
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, height: 400 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Partnership Runs
              </Typography>
              {partnershipData.length > 0 ? (
                <ResponsiveContainer width="100%" height="90%">
                  <RechartsBar data={partnershipData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="partnership" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => [value, 'Runs']}
                      labelFormatter={(label) => `Partnership: ${label}`}
                    />
                    <Bar dataKey="runs" fill="#3b82f6" name="Runs" />
                  </RechartsBar>
                </ResponsiveContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="90%">
                  <Typography color="text.secondary">
                    No partnership data available
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, height: 400 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Partnership Efficiency
              </Typography>
              {partnershipData.length > 0 ? (
                <ResponsiveContainer width="100%" height="90%">
                  <RechartsBar data={partnershipData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="partnership" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => [value, 'Balls']}
                      labelFormatter={(label) => `Partnership: ${label}`}
                    />
                    <Bar dataKey="balls" fill="#dc2626" name="Balls" />
                  </RechartsBar>
                </ResponsiveContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="90%">
                  <Typography color="text.secondary">
                    No partnership data available
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
          {partnershipData.length > 0 && (
            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  Partnership Details
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Partnership</TableCell>
                        <TableCell align="right">Runs</TableCell>
                        <TableCell align="right">Balls</TableCell>
                        <TableCell align="right">Run Rate</TableCell>
                        <TableCell align="right">Strike Rate</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {partnershipData.map((partnership, index) => (
                        <TableRow key={index}>
                          <TableCell>{partnership.partnership}</TableCell>
                          <TableCell align="right">
                            <Chip label={partnership.runs} color="primary" size="small" />
                          </TableCell>
                          <TableCell align="right">{partnership.balls}</TableCell>
                          <TableCell align="right">
                            <Chip 
                              label={partnership.runRate?.toFixed(2) || '0.00'} 
                              color="success" 
                              size="small" 
                            />
                          </TableCell>
                          <TableCell align="right">
                            {partnership.balls > 0 ? ((partnership.runs / partnership.balls) * 100).toFixed(2) : '0.00'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Grid>
          )}
        </Grid>
      )}

      {activeTab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Bowling Analysis
              </Typography>
              {bowlingAnalysis.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Bowler</TableCell>
                        <TableCell align="right">Overs</TableCell>
                        <TableCell align="right">Maidens</TableCell>
                        <TableCell align="right">Runs</TableCell>
                        <TableCell align="right">Wickets</TableCell>
                        <TableCell align="right">Economy</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {bowlingAnalysis.map((bowler, index) => (
                        <TableRow key={index}>
                          <TableCell>{bowler.bowler}</TableCell>
                          <TableCell align="right">{bowler.overs?.toFixed(1)}</TableCell>
                          <TableCell align="right">{bowler.maidens}</TableCell>
                          <TableCell align="right">{bowler.runs}</TableCell>
                          <TableCell align="right">
                            <Chip label={bowler.wickets} color="success" size="small" />
                          </TableCell>
                          <TableCell align="right">
                            <Chip 
                              label={bowler.economy?.toFixed(2)} 
                              color={
                                bowler.economy < 5 ? 'success' :
                                bowler.economy < 6 ? 'warning' : 'error'
                              }
                              size="small" 
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="200px">
                  <Typography color="text.secondary">
                    No bowling data available for the selected match
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, height: 400 }}>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                Wicket Distribution
              </Typography>
              {bowlingAnalysis.length > 0 ? (
                <ResponsiveContainer width="100%" height="90%">
                  <RechartsPie>
                    <Pie
                      data={bowlingAnalysis.filter(bowler => bowler.wickets > 0)}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ bowler, wickets }) => `${bowler}: ${wickets}`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="wickets"
                      nameKey="bowler"
                    >
                      {bowlingAnalysis.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [value, 'Wickets']} />
                  </RechartsPie>
                </ResponsiveContainer>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" height="90%">
                  <Typography color="text.secondary">
                    No wicket data available
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      )}

      {activeTab === 3 && (
        <Paper sx={{ p: 3, textAlign: 'center', height: 400 }}>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            Field Placement Analysis
          </Typography>
          <Typography color="text.secondary">
            Field visualization and analysis coming soon...
          </Typography>
          {/* Add field visualization component here */}
        </Paper>
      )}

      {activeTab === 4 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            Ball by Ball Commentary
          </Typography>
          {ballByBallData.length > 0 ? (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Over</TableCell>
                    <TableCell>Ball</TableCell>
                    <TableCell>Runs</TableCell>
                    <TableCell>Batsman</TableCell>
                    <TableCell>Bowler</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Commentary</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ballByBallData.map((ball, index) => (
                    <TableRow key={index}>
                      <TableCell>{ball.over}</TableCell>
                      <TableCell>{ball.ball}</TableCell>
                      <TableCell>
                        <Chip
                          label={ball.runs}
                          size="small"
                          sx={{
                            bgcolor: getBallColor(ball),
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        />
                      </TableCell>
                      <TableCell>{getBatsmanName(ball)}</TableCell>
                      <TableCell>{getBowlerName(ball)}</TableCell>
                      <TableCell>
                        <Chip
                          label={getBallType(ball)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {ball.commentary || 'No commentary available'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box display="flex" justifyContent="center" alignItems="center" height="200px">
              <Typography color="text.secondary">
                No ball-by-ball data available for the selected match and over range
              </Typography>
            </Box>
          )}
        </Paper>
      )}
    </Box>
  );
};

export default MatchAnalysis;