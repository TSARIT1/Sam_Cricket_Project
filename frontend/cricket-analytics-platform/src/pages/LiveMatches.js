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

  const [allMatches, setAllMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState([]); // real teams from backend for dropdown

  // Normalize a backend CricketMatch into the shape the cards expect
  const normalizeMatch = (m) => ({
    id: m.id,
    team1: m.team1?.name || m.team1Country || 'Team 1',
    team2: m.team2?.name || m.team2Country || 'Team 2',
    score1: m.score1 || (m.team1Score != null ? `${m.team1Score}/${m.team1Wickets ?? 0}` : '0/0'),
    score2: m.score2 || (m.team2Score != null ? `${m.team2Score}/${m.team2Wickets ?? 0}` : '0/0'),
    overs1: m.team1Overs ?? m.overs1 ?? 0,
    overs2: m.team2Overs ?? m.overs2 ?? 0,
    runRate1: m.team1Overs > 0 ? ((m.team1Score || 0) / m.team1Overs).toFixed(2) : 0,
    runRate2: m.team2Overs > 0 ? ((m.team2Score || 0) / m.team2Overs).toFixed(2) : 0,
    status: (m.matchStatus || 'DRAFT').toLowerCase(),
    currentBatsmen: ['—', '—'],
    currentBowler: '—',
    recentBalls: [],
    prediction: m.prediction ?? 50,
    matchResult: m.matchResult || null,
    winningTeam: m.winningTeam?.name || null,
  });

  const fetchAllMatches = async () => {
    try {
      setLoading(true);
      const res = await cricketAPI.getMatches();
      setAllMatches((res.data || []).map(normalizeMatch));
    } catch (err) {
      console.error('Failed to load matches', err);
      setSnackbar({ open: true, message: 'Could not load matches from backend.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const res = await cricketAPI.getTeams();
      setTeams(res.data || []);
    } catch (err) {
      console.error('Failed to load teams', err);
    }
  };

  useEffect(() => {
    fetchAllMatches();
    fetchTeams();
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
    if (!matchForm.team1 || !matchForm.team2) {
      setSnackbar({ open: true, message: 'Please select both teams.', severity: 'warning' });
      return;
    }
    if (matchForm.team1 === matchForm.team2) {
      setSnackbar({ open: true, message: 'Team 1 and Team 2 cannot be the same.', severity: 'warning' });
      return;
    }
    try {
      // ✅ Use correct field names that backend DTO expects
      const payload = {
        team1Country: matchForm.team1,
        team2Country: matchForm.team2,
        matchStatus: matchForm.status.toUpperCase(),
        score1: matchForm.score1 || '0/0',
        score2: matchForm.score2 || '0/0',
        overs1: Number(matchForm.overs1) || 0,
        overs2: Number(matchForm.overs2) || 0,
        prediction: Number(matchForm.prediction) || 50,
      };
      console.log('Saving match to backend:', payload);

      if (editingMatch) {
        // ✅ editingMatch is the ID number directly, not an object
        await cricketAPI.updateMatch(editingMatch, payload);
        setSnackbar({ open: true, message: 'Match updated successfully!', severity: 'success' });
      } else {
        await cricketAPI.addMatch(payload);
        setSnackbar({ open: true, message: 'Match created successfully!', severity: 'success' });
      }

      handleCloseDialog();
      // ✅ Reload all matches from backend after save
      await fetchAllMatches();

    } catch (err) {
      console.error('Save match failed', err);
      const msg = err.response?.data?.message || err.response?.data || err.message || 'Unknown error';
      setSnackbar({ open: true, message: `Failed to save match: ${msg}`, severity: 'error' });
    }
  };

  const handleDeleteMatch = async (id) => {
    if (window.confirm('Are you sure you want to delete this match?')) {
      try {
        await cricketAPI.deleteMatch(id);
        setAllMatches(prev => prev.filter(m => m.id !== id));
        setSnackbar({ open: true, message: 'Match deleted successfully!', severity: 'info' });
      } catch (err) {
        console.error('Delete match failed:', err);
        setSnackbar({ open: true, message: 'Failed to delete match.', severity: 'error' });
      }
    }
  };

  const handleStartMatch = async (id) => {
    try {
      // Navigate to Match Management to run the full toss/start flow
      setSnackbar({ open: true, message: 'Go to Match Management to start this match with a toss.', severity: 'info' });
    } catch (err) {
      console.error('Start match failed:', err);
    }
  };

  const handleCompleteMatch = async (id) => {
    if (window.confirm('Mark this match as completed?')) {
      try {
        await cricketAPI.completeMatch(id);
        await fetchAllMatches();
        setSnackbar({ open: true, message: 'Match marked as completed!', severity: 'success' });
      } catch (err) {
        console.error('Complete match failed:', err);
        setSnackbar({ open: true, message: 'Failed to complete match: ' + (err.response?.data || err.message), severity: 'error' });
      }
    }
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
    0: allMatches.filter(m => m.status === 'live'),
    1: allMatches.filter(m => m.status === 'upcoming' || m.status === 'scheduled'),
    2: allMatches.filter(m => m.status === 'completed'),
    3: allMatches.filter(m => m.status === 'draft'),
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
              <FormControl fullWidth margin="normal">
                <InputLabel>Team 1</InputLabel>
                <Select
                  name="team1"
                  value={matchForm.team1}
                  onChange={handleFormChange}
                  label="Team 1"
                >
                  {teams.length === 0 && (
                    <MenuItem disabled>No teams found — add teams first</MenuItem>
                  )}
                  {teams.map(t => (
                    <MenuItem key={t.id} value={t.name}>{t.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Team 2</InputLabel>
                <Select
                  name="team2"
                  value={matchForm.team2}
                  onChange={handleFormChange}
                  label="Team 2"
                >
                  {teams.length === 0 && (
                    <MenuItem disabled>No teams found — add teams first</MenuItem>
                  )}
                  {teams.filter(t => t.name !== matchForm.team1).map(t => (
                    <MenuItem key={t.id} value={t.name}>{t.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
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
                  const draftMatch = allMatches.find(m => m.status === 'draft');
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