// pages/LiveMatches.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tab,
  Tabs,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  Refresh,
  SportsCricket,
  Edit,
  Delete,
  Add,
  CheckCircle,
  Schedule,
} from '@mui/icons-material';
import { cricketAPI } from '../services/api';

const LiveMatches = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [isLive, setIsLive] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [liveMatches, setLiveMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); 
  const [match, setMatch] = useState([]);

  useEffect(() => {
    cricketAPI.getLiveMatches()
    .then(response => {
      setLiveMatches(response.data);
      setLoading(false);
    })
    .catch(err => {
      console.error(err);
      setError('Failed to load live matches');
      setLoading(false);
    });
  },[]);

  const [completedMatches, setCompletedMatches] = useState([]);
  const [loadingCompleted, setLoadingCompleted] = useState(false);
  
  useEffect(() => {
    const fetchCompletedMatches = async () => {
      try{
        setLoadingCompleted(true);
        const res = await cricketAPI.getCompletedMatches();
        console.log("Completed Matches API response:",res.data);
        setCompletedMatches (res.data);
      } catch (err) {
        console.error('Failed to load completed matches',err);
      } finally {
        setLoadingCompleted(false);
      }
    };

    fetchCompletedMatches();
  }, []);

      


  const [matchForm, setMatchForm] = useState({
    team1: '',
    team2: '',
    score1: '0/0',
    score2: '0/0',
    overs1: 0.0,
    overs2: 0.0,
    runRate1: 0.0,
    runRate2: 0.0,
    status: 'draft',
    currentBatsmen: ['Player 1', 'Player 2'],
    currentBowler: 'Bowler 1',
    recentBalls: ['0', '0', '0', '0', '0', '0'],
    prediction: 50,
  });

  // Sample data with different statuses
  const [matches, setMatches] = useState([
    {
      id: 1,
      team1: 'IND',
      team2: 'AUS',
      score1: '245/3',
      score2: '189/7',
      overs1: 42.3,
      overs2: 38.1,
      runRate1: 5.8,
      runRate2: 4.9,
      status: 'live',
      currentBatsmen: ['V Kohli', 'R Sharma'],
      currentBowler: 'P Cummins',
      recentBalls: ['4', '1', 'W', '0', '6', '2'],
      prediction: 72,
    },
    {
      id: 2,
      team1: 'ENG',
      team2: 'NZ',
      score1: '178/2',
      score2: '156/5',
      overs1: 32.5,
      overs2: 29.3,
      runRate1: 5.4,
      runRate2: 5.3,
      status: 'live',
      currentBatsmen: ['J Root', 'J Bairstow'],
      currentBowler: 'T Boult',
      recentBalls: ['1', '0', '4', '2', '1', '0'],
      prediction: 65,
    },
    {
      id: 3,
      team1: 'PAK',
      team2: 'SA',
      score1: '0/0',
      score2: '0/0',
      overs1: 0.0,
      overs2: 0.0,
      runRate1: 0.0,
      runRate2: 0.0,
      status: 'upcoming',
      currentBatsmen: ['Batsman 1', 'Batsman 2'],
      currentBowler: 'Bowler',
      recentBalls: ['-', '-', '-', '-', '-', '-'],
      prediction: 50,
    },
    {
      id: 4,
      team1: 'WI',
      team2: 'SL',
      score1: '280/8',
      score2: '275/10',
      overs1: 50.0,
      overs2: 49.3,
      runRate1: 5.6,
      runRate2: 5.56,
      status: 'completed',
      currentBatsmen: ['-', '-'],
      currentBowler: '-',
      recentBalls: ['1', '2', 'W', '0', '4', '1'],
      prediction: 100,
    },
    {
      id: 5,
      team1: 'BAN',
      team2: 'AFG',
      score1: '0/0',
      score2: '0/0',
      overs1: 0.0,
      overs2: 0.0,
      runRate1: 0.0,
      runRate2: 0.0,
      status: 'draft',
      currentBatsmen: ['Player A', 'Player B'],
      currentBowler: 'Player C',
      recentBalls: ['-', '-', '-', '-', '-', '-'],
      prediction: 50,
    },
  ]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setMatchForm({
      ...matchForm,
      [name]: value,
    });
  };

  const handleOpenDialog = (match = null) => {
    if (match) {
      setEditingMatch(match.id);
      setMatchForm(match);
    } else {
      setEditingMatch(null);
      setMatchForm({
        team1: '',
        team2: '',
        score1: '0/0',
        score2: '0/0',
        overs1: 0.0,
        overs2: 0.0,
        runRate1: 0.0,
        runRate2: 0.0,
        status: 'draft',
        currentBatsmen: ['Player 1', 'Player 2'],
        currentBowler: 'Bowler 1',
        recentBalls: ['0', '0', '0', '0', '0', '0'],
        prediction: 50,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingMatch(null);
  };

  const handleSaveMatch = async () => {
    try{
      const payload = {
        team1: matchForm.team1,
        team2: matchForm.team2,
        matchStatus: matchForm.status.toUpperCase(),
        score1: matchForm.score1,
        score2: matchForm.score2,
        overs1: Number(matchForm.overs1),
        overs2: Number(matchForm.overs2),
        prediction: Number(matchForm.prediction,10) || 50,
      };
      console.log("Saving match to backend:",payload);
      if(editingMatch){
        await cricketAPI.updateMatch(editingMatch.id,payload);
        setSnackbar({
          open : true,
          message : 'Match updated successfully!',
          severity : 'success'
        });
      } else {
        const res = await cricketAPI.addMatch(payload);
        const savedMatch = res.data;
        
        console.log("Saved match response:",res);
        const status = savedMatch.matchStatus;

        if(status === "DRAFT"){
          fetchMatchesByStatus("DRAFT", setDraftMatches);
        }
        else if(status === "UPCOMING"){
          fetchMatchesByStatus("UPCOMING", setUpcomingMatches);
        }
        else if(status === "LIVE"){
          fetchMatchesByStatus("LIVE", setLiveMatches);
        }
        // else if(status === "COMPLETED"){
        //   fetchMatchesByStatus("COMPLETED", setCompletedMatches);
        // }

        setSnackbar({
          open : true,
          message : 'Match created successfully!',
          severity : 'success'
        }); 
      }
      handleCloseDialog();
    } catch (err) {
      console.error("Save match failed",err);
      setSnackbar({
        open : true,
        message : 'Failed to save match. Please try again.',
        severity : 'error'
      });
    }
  };

  const handleDeleteMatch = (id) => {
    if (window.confirm('Are you sure you want to delete this match?')) {
      setMatches(matches.filter(m => m.id !== id));
      setSnackbar({
        open: true,
        message: 'Match deleted successfully!',
        severity: 'info'
      });
    }
  };

  const handleStartMatch = (id) => {
    setMatches(matches.map(m => 
      m.id === id ? { ...m, status: 'live' } : m
    ));
    setSnackbar({
      open: true,
      message: 'Match started!',
      severity: 'success'
    });
  };

  const handleCompleteMatch = (id) => {
    const match = matches.find(m => m.id === id);
    const winnerPrediction = match.prediction > 50 ? match.team1 : match.team2;
    setMatches(matches.map(m => 
      m.id === id ? { ...m, status: 'completed' } : m
    ));
    setSnackbar({
      open: true,
      message: `Match completed! ${winnerPrediction} wins!`,
      severity: 'success'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'live': return 'error';
      case 'upcoming': return 'warning';
      case 'completed': return 'success';
      case 'draft': return 'info';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'live': return <PlayArrow fontSize="small" />;
      case 'upcoming': return <Schedule fontSize="small" />;
      case 'completed': return <CheckCircle fontSize="small" />;
      case 'draft': return <Edit fontSize="small" />;
      default: return null;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'live': return 'LIVE';
      case 'upcoming': return 'UPCOMING';
      case 'completed': return 'COMPLETED';
      case 'draft': return 'DRAFT';
      default: return status.toUpperCase();
    }
  };

  const getWinProbabilityColor = (probability) => {
    if (probability >= 70) return 'success';
    if (probability > 50) return 'warning';
    return 'error';
  };

  const LiveMatchCard = ({ match, showActions = true }) => (
    <Card sx={{ 
      mb: 3, 
      border: 2, 
      borderColor: match.status === 'live' ? 'success.main' : 'divider',
      position: 'relative'
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Chip 
            label={getStatusText(match.status)} 
            color={getStatusColor(match.status)} 
            size="small" 
            icon={getStatusIcon(match.status)}
          />
          {showActions && (
            <Box>
              <IconButton size="small" onClick={() => handleOpenDialog(match)}>
                <Edit />
              </IconButton>
              <IconButton size="small" onClick={() => handleDeleteMatch(match.id)} color="error">
                <Delete />
              </IconButton>
              {match.status === 'draft' && (
                <Button 
                  size="small" 
                  variant="contained" 
                  color="success"
                  onClick={() => handleStartMatch(match.id)}
                  sx={{ ml: 1 }}
                >
                  Start Match
                </Button>
              )}
              {match.status === 'live' && (
                <Button 
                  size="small" 
                  variant="contained" 
                  color="primary"
                  onClick={() => handleCompleteMatch(match.id)}
                  sx={{ ml: 1 }}
                >
                  Complete Match
                </Button>
              )}
            </Box>
          )}
        </Box>

        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={5}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" fontWeight="bold">
                {match.team1}
              </Typography>
              <Typography variant="h5" color="primary" fontWeight="bold">
                {match.score1}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {match.overs1 > 0 ? `RR: ${match.runRate1}` : 'Yet to bat'}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={2} sx={{ textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              VS
            </Typography>
          </Grid>

          <Grid item xs={12} md={5}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" fontWeight="bold">
                {match.team2}
              </Typography>
              <Typography variant="h5" color="primary" fontWeight="bold">
                {match.score2}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {match.overs2 > 0 ? `RR: ${match.runRate2}` : 'Yet to bat'}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Win Probability - Only show for live matches */}
        {match.status === 'live' && (
          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography variant="body2" gutterBottom>
              Win Probability
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={match.prediction} 
              color={getWinProbabilityColor(match.prediction)}
              sx={{ height: 8, borderRadius: 4 }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Typography variant="caption">
                {match.team1}: {match.prediction}%
              </Typography>
              <Typography variant="caption">
                {match.team2}: {100 - match.prediction}%
              </Typography>
            </Box>
          </Box>
        )}

        {/* Current Players - Only show for live matches */}
        {match.status === 'live' && (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" fontWeight="bold">
                Batting:
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {match.currentBatsmen.join(', ')}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" fontWeight="bold">
                Bowling:
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {match.currentBowler}
              </Typography>
            </Grid>
          </Grid>
        )}

        {/* Recent Balls - Only show for live and completed matches */}
        {(match.status === 'live' || match.status === 'completed') && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" fontWeight="bold" gutterBottom>
              Recent Balls:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {match.recentBalls.map((ball, index) => (
                <Chip
                  key={index}
                  label={ball}
                  size="small"
                  color={ball === 'W' ? 'error' : ball === '4' || ball === '6' ? 'success' : 'default'}
                  variant="outlined"
                />
              ))}
            </Box>
          </Box>
        )}

        {/* Match Status Specific Info */}
        {match.status === 'completed' && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
            <Typography variant="body2" color="success.contrastText" align="center">
              {match.prediction > 50 ? match.team1 : match.team2} won the match!
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const filteredMatches = {
    0: matches.filter(m => m.status === 'live'), // Live Matches
    1: matches.filter(m => m.status === 'upcoming'), // Upcoming Matches
    2: matches.filter(m => m.status === 'completed'), // Completed Matches
    3: matches.filter(m => m.status === 'draft'), // Draft Matches
  };

  const tabLabels = ['Live Matches', 'Upcoming Matches', 'Completed Matches', 'Draft Matches'];

  return (

    // <div>
    //   <h2>Live Matches</h2>

    //   <ul>
    //     {liveMatches.map(match => (
    //       <li key={match.id}>
    //         {match.team1} vs {match.team2} - {match.score1} / {match.overs1} 
    //       </li>
    //     ))}
    //   </ul>
    // </div>

    <Box>
      {/* Snackbar for notifications */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={3000} 
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Edit/Create Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingMatch ? 'Edit Match' : 'Create New Match'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Team 1"
                name="team1"
                value={matchForm.team1}
                onChange={handleFormChange}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Team 2"
                name="team2"
                value={matchForm.team2}
                onChange={handleFormChange}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Score 1 (e.g., 245/3)"
                name="score1"
                value={matchForm.score1}
                onChange={handleFormChange}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Score 2 (e.g., 189/7)"
                name="score2"
                value={matchForm.score2}
                onChange={handleFormChange}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Overs 1"
                name="overs1"
                value={matchForm.overs1}
                onChange={handleFormChange}
                margin="normal"
                inputProps={{ step: 0.1 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Overs 2"
                name="overs2"
                value={matchForm.overs2}
                onChange={handleFormChange}
                margin="normal"
                inputProps={{ step: 0.1 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Win Probability %"
                name="prediction"
                value={matchForm.prediction}
                onChange={handleFormChange}
                margin="normal"
                inputProps={{ min: 0, max: 100 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={matchForm.status}
                  onChange={handleFormChange}
                  label="Status"
                >
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="upcoming">Upcoming</MenuItem>
                  <MenuItem value="live">Live</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSaveMatch} variant="contained" color="primary">
            {editingMatch ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <div>
          <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
            Cricket Matches Dashboard
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Manage and track all cricket matches
          </Typography>
        </div>
        <Box>
          <Button
            variant="contained"
            color="success"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
            sx={{ mr: 2 }}
          >
            Add New Match
          </Button>
          <IconButton onClick={() => setIsLive(!isLive)} color={isLive ? 'error' : 'default'}>
            {isLive ? <Pause /> : <PlayArrow />}
          </IconButton>
          <IconButton onClick={() => window.location.reload()} color="primary">
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      {/* Tabs */}
      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
          {tabLabels.map((label, index) => (
            <Tab key={index} label={`${label} (${filteredMatches[index]?.length || 0})`} />
          ))}
        </Tabs>
      </Paper>

      {/* Content for each tab */}
      <Box>
        {filteredMatches[activeTab].length > 0 ? (
          filteredMatches[activeTab].map(match => (
            <LiveMatchCard key={match.id} match={match} showActions={activeTab !== 2} />
          ))
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <SportsCricket sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {activeTab === 0 && "No live matches at the moment"}
              {activeTab === 1 && "No upcoming matches scheduled"}
              {activeTab === 2 && "No completed matches yet"}
              {activeTab === 3 && "No draft matches"}
            </Typography>
            {activeTab === 0 && (
              <Button
                variant="contained"
                color="success"
                startIcon={<PlayArrow />}
                onClick={() => {
                  const draftMatch = matches.find(m => m.status === 'draft');
                  if (draftMatch) {
                    handleStartMatch(draftMatch.id);
                  } else {
                    handleOpenDialog();
                  }
                }}
                sx={{ mt: 2 }}
              >
                Start a Match Now
              </Button>
            )}
          </Paper>
        )}
      </Box>
      {/* Content for each tab */}
{/* <Box>
  {activeTab === 2 ? (
    // ✅ COMPLETED MATCHES TAB
    completedMatches.length > 0 ? (
      completedMatches.map(match => (
        <LiveMatchCard
          key={match.id}
          match={match}
          showActions={false}
        />
      ))
    ) : (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          No completed matches found.
        </Typography>
      </Paper>
    )
  ) : (
    // ✅ LIVE / UPCOMING / DRAFT TABS
    filteredMatches[activeTab].length > 0 ? (
      filteredMatches[activeTab].map(match => (
        <LiveMatchCard
          key={match.id}
          match={match}
          showActions={true}
        />
      ))
    ) : (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          {activeTab === 0 && "No live matches at the moment"}
          {activeTab === 1 && "No upcoming matches scheduled"}
          {activeTab === 3 && "No draft matches"}
        </Typography>
      </Paper>
    )
  )}
</Box> */}

    </Box>
  );
};

export default LiveMatches;