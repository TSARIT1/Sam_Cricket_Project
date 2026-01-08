import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  TextField,
  InputAdornment,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  LinearProgress,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import {
  Search,
  Add,
  Edit,
  Delete,
  PersonAdd,
  SportsCricket,
} from '@mui/icons-material';

const API_BASE_URL = 'http://localhost:8080/api/cricket';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Dialog states
  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const [playerDialogOpen, setPlayerDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  
  // Form states
  const [teamForm, setTeamForm] = useState({
    name: '',
    shortName: '',
    flagEmoji: '',
    captain: '',
    coach: '',
    ranking: '',
    primaryColor: '#1e3a8a',
  });
  
  const [playerForm, setPlayerForm] = useState({
    fname: '',
    lname: '',
    displayName: '',
    age: '',
    role: '',
    battingStyle: '',
    bowlingStyle: '',
    jerseyNumber: '',
    country: '',
    matchesPlayed: '',
    totalRuns: '',
    totalWickets: '',
    battingAverage: '',
    strikeRate: '',
    economyRate: '',
    imageUrl: '',
  });

  // Load teams on component mount
  const loadTeams = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/teams/with-players`);
      if (response.ok) {
        const teamsData = await response.json();
        setTeams(teamsData);
      } else {
        throw new Error('Failed to load teams');
      }
    } catch (err) {
      setError('Failed to load teams: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const filteredTeams = teams.filter(team =>
    team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    team.shortName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFormColor = (result) => {
    switch (result) {
      case 'W': return 'success';
      case 'L': return 'error';
      case 'D': return 'warning';
      default: return 'default';
    }
  };

  // Team CRUD Operations
  const handleCreateTeam = () => {
    setTeamForm({
      name: '',
      shortName: '',
      flagEmoji: '',
      captain: '',
      coach: '',
      ranking: '',
      primaryColor: '#1e3a8a',
    });
    setSelectedTeam(null);
    setTeamDialogOpen(true);
  };

  const handleEditTeam = (team) => {
    setTeamForm({
      name: team.name,
      shortName: team.shortName,
      flagEmoji: team.flagEmoji || '',
      captain: team.captain || '',
      coach: team.coach || '',
      ranking: team.ranking || '',
      primaryColor: team.primaryColor || '#1e3a8a',
    });
    setSelectedTeam(team);
    setTeamDialogOpen(true);
  };

  const handleSaveTeam = async () => {
    try {
      const url = selectedTeam ? 
        `${API_BASE_URL}/teams/${selectedTeam.id}` : 
        `${API_BASE_URL}/teams`;
      
      const method = selectedTeam ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(teamForm),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setSuccess(selectedTeam ? 'Team updated successfully!' : 'Team created successfully!');
      setTeamDialogOpen(false);
      loadTeams();
    } catch (err) {
      setError('Failed to save team: ' + err.message);
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/teams/${teamId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || `HTTP error! status: ${response.status}`);
        }

        setSuccess('Team deleted successfully!');
        loadTeams();
      } catch (err) {
        setError('Failed to delete team: ' + err.message);
      }
    }
  };

  // Player CRUD Operations
  const handleAddPlayer = (team) => {
    setSelectedTeam(team);
    setPlayerForm({
      fname: '',
      lname: '',
      displayName: '',
      age: '',
      role: '',
      battingStyle: '',
      bowlingStyle: '',
      jerseyNumber: '',
      country: team.shortName || '',
      matchesPlayed: '',
      totalRuns: '',
      totalWickets: '',
      battingAverage: '',
      strikeRate: '',
      economyRate: '',
      imageUrl: '',
    });
    setPlayerDialogOpen(true);
  };

  const handleSavePlayer = async () => {
    try {
      const playerData = {
        ...playerForm,
        matchesPlayed: parseInt(playerForm.matchesPlayed) || 0,
        totalRuns: parseInt(playerForm.totalRuns) || 0,
        totalWickets: parseInt(playerForm.totalWickets) || 0,
        battingAverage: parseFloat(playerForm.battingAverage) || 0.0,
        strikeRate: parseFloat(playerForm.strikeRate) || 0.0,
        economyRate: parseFloat(playerForm.economyRate) || 0.0,
        age: parseInt(playerForm.age) || null,
        jerseyNumber: parseInt(playerForm.jerseyNumber) || null,
      };

      const response = await fetch(`${API_BASE_URL}/teams/${selectedTeam.id}/players`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(playerData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }

      setSuccess('Player added to team successfully!');
      setPlayerDialogOpen(false);
      loadTeams();
    } catch (err) {
      setError('Failed to add player: ' + err.message);
    }
  };

  const handleDeletePlayer = async (playerId) => {
    if (window.confirm('Are you sure you want to remove this player from the team?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/teams/${selectedTeam.id}/players/${playerId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || `HTTP error! status: ${response.status}`);
        }

        setSuccess('Player removed from team successfully!');
        loadTeams();
      } catch (err) {
        setError('Failed to remove player: ' + err.message);
      }
    }
  };

  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Notifications */}
      <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert severity="error" onClose={handleCloseSnackbar}>
          {error}
        </Alert>
      </Snackbar>
      
      <Snackbar open={!!success} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert severity="success" onClose={handleCloseSnackbar}>
          {success}
        </Alert>
      </Snackbar>

      <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
        Teams Management
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
        Manage cricket teams and their players
      </Typography>

      {/* Header with Search and Add Button */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" gap={2}>
          <TextField
            placeholder="Search teams..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1 }}
          />
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleCreateTeam}
          >
            Add Team
          </Button>
        </Box>
      </Paper>

      {/* Teams Grid */}
      <Grid container spacing={3}>
        {filteredTeams.map((team) => (
          <Grid item xs={12} md={6} lg={4} key={team.id}>
            <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 0 }}>
                {/* Team Header */}
                <Box
                  sx={{
                    bgcolor: team.primaryColor || '#1e3a8a',
                    color: 'white',
                    p: 3,
                    textAlign: 'center',
                    position: 'relative',
                  }}
                >
                  <Typography variant="h4" sx={{ mb: 1 }}>
                    {team.flagEmoji || '🏏'}
                  </Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {team.name}
                  </Typography>
                  <Typography variant="body1" sx={{ opacity: 0.9 }}>
                    {team.shortName}
                  </Typography>
                  
                  {/* Action Buttons */}
                  <Box sx={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 1 }}>
                    <IconButton 
                      size="small" 
                      sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)' }}
                      onClick={() => handleEditTeam(team)}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton 
                      size="small" 
                      sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)' }}
                      onClick={() => handleDeleteTeam(team.id)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                  
                  <Chip
                    label={`Rank #${team.ranking || 'N/A'}`}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 16,
                      left: 16,
                      bgcolor: 'rgba(255,255,255,0.2)',
                      color: 'white',
                    }}
                  />
                </Box>

                {/* Team Details */}
                <Box sx={{ p: 3 }}>
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Captain
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {team.captain || 'Not set'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Coach
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {team.coach || 'Not set'}
                      </Typography>
                    </Grid>
                  </Grid>

                  {/* Statistics */}
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Win Percentage
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {team.winPercentage || 0}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={team.winPercentage || 0}
                      color={
                        (team.winPercentage || 0) > 65 ? 'success' :
                        (team.winPercentage || 0) > 55 ? 'warning' : 'error'
                      }
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>

                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={4} sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" fontWeight="bold" color="primary">
                        {team.totalMatches || 0}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Matches
                      </Typography>
                    </Grid>
                    <Grid item xs={4} sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" fontWeight="bold" color="success.main">
                        {team.wins || 0}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Wins
                      </Typography>
                    </Grid>
                    <Grid item xs={4} sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" fontWeight="bold" color="error.main">
                        {team.losses || 0}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Losses
                      </Typography>
                    </Grid>
                  </Grid>

                  {/* Recent Form */}
                  {team.recentForm && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Recent Form
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {team.recentForm.split(',').map((result, index) => (
                          <Chip
                            key={index}
                            label={result}
                            color={getFormColor(result)}
                            size="small"
                            sx={{ minWidth: 32 }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}

                  {/* Players Section */}
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Players ({team.players ? team.players.length : 0})
                    </Typography>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<PersonAdd />}
                      onClick={() => handleAddPlayer(team)}
                      size="small"
                    >
                      Manage Players
                    </Button>
                    
                    {team.players && team.players.slice(0, 3).map((player) => (
                      <Box key={player.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {player.fname} {player.lname}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            #{player.jerseyNumber} • {player.role}
                          </Typography>
                        </Box>
                        <IconButton 
                          size="small" 
                          onClick={() => handleDeletePlayer(player.id)}
                          color="error"
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    ))}
                    
                    {team.players && team.players.length > 3 && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        +{team.players.length - 3} more players
                      </Typography>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredTeams.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            {searchTerm ? 'No teams found matching your search' : 'No teams available'}
          </Typography>
          <Button variant="contained" startIcon={<Add />} onClick={handleCreateTeam} sx={{ mt: 2 }}>
            Create First Team
          </Button>
        </Paper>
      )}

      {/* Team Dialog */}
      <Dialog open={teamDialogOpen} onClose={() => setTeamDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedTeam ? 'Edit Team' : 'Create New Team'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Team Name"
                value={teamForm.name}
                onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Short Name"
                value={teamForm.shortName}
                onChange={(e) => setTeamForm({ ...teamForm, shortName: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Flag Emoji"
                value={teamForm.flagEmoji}
                onChange={(e) => setTeamForm({ ...teamForm, flagEmoji: e.target.value })}
                placeholder="🇮🇳"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Ranking"
                type="number"
                value={teamForm.ranking}
                onChange={(e) => setTeamForm({ ...teamForm, ranking: parseInt(e.target.value) || '' })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Captain"
                value={teamForm.captain}
                onChange={(e) => setTeamForm({ ...teamForm, captain: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Coach"
                value={teamForm.coach}
                onChange={(e) => setTeamForm({ ...teamForm, coach: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Primary Color"
                type="color"
                value={teamForm.primaryColor}
                onChange={(e) => setTeamForm({ ...teamForm, primaryColor: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTeamDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveTeam} variant="contained">
            {selectedTeam ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Player Dialog */}
      <Dialog open={playerDialogOpen} onClose={() => setPlayerDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Add Player to {selectedTeam?.name}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="First Name"
                value={playerForm.fname}
                onChange={(e) => setPlayerForm({ ...playerForm, fname: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={playerForm.lname}
                onChange={(e) => setPlayerForm({ ...playerForm, lname: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Display Name"
                value={playerForm.displayName}
                onChange={(e) => setPlayerForm({ ...playerForm, displayName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Age"
                type="number"
                value={playerForm.age}
                onChange={(e) => setPlayerForm({ ...playerForm, age: parseInt(e.target.value) || '' })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Role</InputLabel>
                <Select
                  value={playerForm.role}
                  label="Role"
                  onChange={(e) => setPlayerForm({ ...playerForm, role: e.target.value })}
                >
                  <MenuItem value="Batsman">Batsman</MenuItem>
                  <MenuItem value="Bowler">Bowler</MenuItem>
                  <MenuItem value="All-rounder">All-rounder</MenuItem>
                  <MenuItem value="Wicket-keeper">Wicket-keeper</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Jersey Number"
                type="number"
                value={playerForm.jerseyNumber}
                onChange={(e) => setPlayerForm({ ...playerForm, jerseyNumber: parseInt(e.target.value) || '' })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Batting Style"
                value={playerForm.battingStyle}
                onChange={(e) => setPlayerForm({ ...playerForm, battingStyle: e.target.value })}
                placeholder="Right-handed"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Bowling Style"
                value={playerForm.bowlingStyle}
                onChange={(e) => setPlayerForm({ ...playerForm, bowlingStyle: e.target.value })}
                placeholder="Right-arm fast"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Matches Played"
                type="number"
                value={playerForm.matchesPlayed}
                onChange={(e) => setPlayerForm({ ...playerForm, matchesPlayed: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Total Runs"
                type="number"
                value={playerForm.totalRuns}
                onChange={(e) => setPlayerForm({ ...playerForm, totalRuns: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Total Wickets"
                type="number"
                value={playerForm.totalWickets}
                onChange={(e) => setPlayerForm({ ...playerForm, totalWickets: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPlayerDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSavePlayer} variant="contained">
            Add Player
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Teams;