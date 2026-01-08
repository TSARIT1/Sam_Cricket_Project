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
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Avatar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Search,
  SportsCricket,
  Add,
  Edit,
  Delete,
} from '@mui/icons-material';

// Base API URL
const API_BASE_URL = 'http://localhost:8080/api/cricket';

const Players = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    displayName: '',
    country: '',
    role: '',
    battingStyle: '',
    bowlingStyle: '',
    matchesPlayed: '',
    totalRuns: '',
    totalWickets: '',
    battingAverage: '',
    strikeRate: '',
    economyRate: '',
    imageUrl: '',
    age: '',
    jerseyNumber: '',
  });

  // Fetch players from backend
  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/players`);
      if (response.ok) {
        const data = await response.json();
        setPlayers(data);
      } else {
        throw new Error('Failed to fetch players');
      }
    } catch (error) {
      console.error('Error fetching players:', error);
      setSnackbar({ open: true, message: 'Error fetching players', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  const roles = ['All', 'Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'];
  const countries = ['All', 'IND', 'AUS', 'ENG', 'NZ', 'SA', 'PAK', 'WI', 'AFG', 'BAN', 'SL'];

  const filteredPlayers = players.filter(player => {
    const fullName = `${player.firstname} ${player.lastname}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || 
                         (player.displayName && player.displayName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRole = !roleFilter || roleFilter === 'All' || player.role === roleFilter;
    const matchesCountry = !countryFilter || countryFilter === 'All' || player.country === countryFilter;
    
    return matchesSearch && matchesRole && matchesCountry;
  });

  const getRoleColor = (role) => {
    switch (role) {
      case 'Batsman': return 'success';
      case 'Bowler': return 'error';
      case 'All-rounder': return 'warning';
      case 'Wicketkeeper': return 'info';
      default: return 'default';
    }
  };

  const getInitials = (player) => {
    return `${player.fname?.[0] || ''}${player.lname?.[0] || ''}`.toUpperCase();
  };

  const handleOpenDialog = (player = null) => {
    if (player) {
      setEditingPlayer(player);
      setFormData({
        fname: player.fname || '',
        lname: player.lname || '',
        displayName: player.displayName || '',
        country: player.country || '',
        role: player.role || '',
        battingStyle: player.battingStyle || '',
        bowlingStyle: player.bowlingStyle || '',
        matchesPlayed: player.matchesPlayed || '',
        totalRuns: player.totalRuns || '',
        totalWickets: player.totalWickets || '',
        battingAverage: player.battingAverage || '',
        strikeRate: player.strikeRate || '',
        economyRate: player.economyRate || '',
        imageUrl: player.imageUrl || '',
        age: player.age || '',
        jerseyNumber: player.jerseyNumber || '',
      });
    } else {
      setEditingPlayer(null);
      setFormData({
        fname: '',
        lname: '',
        displayName: '',
        country: '',
        role: '',
        battingStyle: '',
        bowlingStyle: '',
        matchesPlayed: '',
        totalRuns: '',
        totalWickets: '',
        battingAverage: '',
        strikeRate: '',
        economyRate: '',
        imageUrl: '',
        age: '',
        jerseyNumber: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingPlayer(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // FIXED: Enhanced handleSubmit with proper error handling
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const playerData = {
        ...formData,
        matchesPlayed: formData.matchesPlayed ? parseInt(formData.matchesPlayed) : 0,
        totalRuns: formData.totalRuns ? parseInt(formData.totalRuns) : 0,
        totalWickets: formData.totalWickets ? parseInt(formData.totalWickets) : 0,
        battingAverage: formData.battingAverage ? parseFloat(formData.battingAverage) : 0.0,
        strikeRate: formData.strikeRate ? parseFloat(formData.strikeRate) : 0.0,
        economyRate: formData.economyRate ? parseFloat(formData.economyRate) : 0.0,
        age: formData.age ? parseInt(formData.age) : null,
        jerseyNumber: formData.jerseyNumber ? parseInt(formData.jerseyNumber) : null,
      };

      const url = editingPlayer ? 
        `${API_BASE_URL}/players/${editingPlayer.id}` : 
        `${API_BASE_URL}/players`;
      
      const method = editingPlayer ? 'PUT' : 'POST';

      console.log('Sending player data:', playerData);

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(playerData),
      });

      // Get the raw response text first
      const responseText = await response.text();
      console.log('Raw response:', responseText);
      console.log('Response status:', response.status);

      if (!response.ok) {
        // Try to parse error message from response
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          // Try to parse as JSON first
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (parseError) {
          // If it's not JSON, use the raw text (but limit length)
          if (responseText && responseText.length > 0) {
            // Extract meaningful text from HTML response if possible
            if (responseText.includes('<title>') || responseText.includes('<!DOCTYPE')) {
              // It's an HTML error page, extract the status text
              errorMessage = `Server error: ${response.status} ${response.statusText}`;
            } else {
              // Use first 200 chars of the response text
              errorMessage = responseText.substring(0, 200);
            }
          } else {
            errorMessage = `${response.status} ${response.statusText}`;
          }
        }
        
        throw new Error(errorMessage);
      }

      // Parse successful response
      const data = JSON.parse(responseText);
      
      setSnackbar({ 
        open: true, 
        message: `Player ${editingPlayer ? 'updated' : 'added'} successfully!`, 
        severity: 'success' 
      });
      fetchPlayers(); // Refresh the list
      handleCloseDialog();
      
    } catch (error) {
      console.error('Error saving player:', error);
      setSnackbar({ 
        open: true, 
        message: `Failed to save player: ${error.message}`, 
        severity: 'error' 
      });
    }
  };

  // FIXED: Enhanced delete with proper error handling
  const handleDeletePlayer = async (playerId) => {
    if (window.confirm('Are you sure you want to delete this player?')) {
      try {
        const response = await fetch(`${API_BASE_URL}/players/${playerId}`, {
          method: 'DELETE',
          headers: {
            'Accept': 'application/json',
          },
        });

        const responseText = await response.text();
        
        if (!response.ok) {
          let errorMessage = `HTTP error! status: ${response.status}`;
          
          try {
            const errorData = JSON.parse(responseText);
            errorMessage = errorData.message || errorData.error || errorMessage;
          } catch {
            if (responseText && responseText.length > 0) {
              errorMessage = responseText.substring(0, 200);
            }
          }
          
          throw new Error(errorMessage);
        }

        // Try to parse success response
        try {
          const data = JSON.parse(responseText);
          setSnackbar({ 
            open: true, 
            message: data.message || 'Player deleted successfully!', 
            severity: 'success' 
          });
        } catch {
          setSnackbar({ 
            open: true, 
            message: 'Player deleted successfully!', 
            severity: 'success' 
          });
        }
        
        fetchPlayers(); // Refresh the list
        
      } catch (error) {
        console.error('Error deleting player:', error);
        setSnackbar({ 
          open: true, 
          message: `Error deleting player: ${error.message}`, 
          severity: 'error' 
        });
      }
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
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
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
            Players Database
          </Typography>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Comprehensive player profiles and statistics
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
          sx={{ mb: 2 }}
        >
          Add Player
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Search players..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={roleFilter}
                label="Role"
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                {roles.map(role => (
                  <MenuItem key={role} value={role}>{role}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Country</InputLabel>
              <Select
                value={countryFilter}
                label="Country"
                onChange={(e) => setCountryFilter(e.target.value)}
              >
                {countries.map(country => (
                  <MenuItem key={country} value={country}>{country}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Players Grid */}
      <Grid container spacing={3}>
        {filteredPlayers.map((player) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={player.id}>
            <Card sx={{ 
              height: '100%', 
              transition: 'transform 0.2s, box-shadow 0.2s', 
              '&:hover': { 
                transform: 'translateY(-4px)',
                boxShadow: 4
              } 
            }}>
              <CardContent sx={{ textAlign: 'center', p: 3, position: 'relative' }}>
                {/* Action Buttons */}
                <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 1 }}>
                  <IconButton 
                    size="small" 
                    onClick={() => handleOpenDialog(player)}
                    sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } }}
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton 
                    size="small" 
                    onClick={() => handleDeletePlayer(player.id)}
                    sx={{ bgcolor: 'error.main', color: 'white', '&:hover': { bgcolor: 'error.dark' } }}
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </Box>

                <Avatar
                  sx={{ 
                    width: 100, 
                    height: 100, 
                    mx: 'auto', 
                    mb: 2, 
                    bgcolor: 'primary.main',
                    fontSize: '2rem',
                    fontWeight: 'bold'
                  }}
                  src={player.imageUrl}
                >
                  {getInitials(player)}
                </Avatar>
                
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  {player.fname} {player.lname}
                </Typography>
                
                {player.displayName && (
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    @{player.displayName}
                  </Typography>
                )}
                
                <Box sx={{ mb: 2 }}>
                  <Chip 
                    label={player.country} 
                    size="small" 
                    variant="outlined" 
                    sx={{ mr: 1 }} 
                  />
                  <Chip 
                    label={player.role} 
                    color={getRoleColor(player.role)}
                    size="small" 
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {player.battingStyle} • {player.bowlingStyle}
                </Typography>

                {player.age && (
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Age: {player.age} • Jersey: {player.jerseyNumber}
                  </Typography>
                )}

                <Grid container spacing={1} sx={{ mt: 2 }}>
                  <Grid item xs={6}>
                    <Typography variant="body2" fontWeight="bold">
                      {player.matchesPlayed}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Matches
                    </Typography>
                  </Grid>
                  
                  {player.totalRuns > 0 && (
                    <Grid item xs={6}>
                      <Typography variant="body2" fontWeight="bold">
                        {player.totalRuns.toLocaleString()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Runs
                      </Typography>
                    </Grid>
                  )}
                  
                  {player.totalWickets > 0 && (
                    <Grid item xs={6}>
                      <Typography variant="body2" fontWeight="bold">
                        {player.totalWickets}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Wickets
                      </Typography>
                    </Grid>
                  )}
                  
                  {player.battingAverage > 0 && (
                    <Grid item xs={6}>
                      <Typography variant="body2" fontWeight="bold">
                        {player.battingAverage.toFixed(1)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Average
                      </Typography>
                    </Grid>
                  )}
                  
                  {player.strikeRate > 0 && (
                    <Grid item xs={6}>
                      <Typography variant="body2" fontWeight="bold">
                        {player.strikeRate.toFixed(1)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Strike Rate
                      </Typography>
                    </Grid>
                  )}
                  
                  {player.economyRate > 0 && (
                    <Grid item xs={6}>
                      <Typography variant="body2" fontWeight="bold">
                        {player.economyRate.toFixed(1)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Economy
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredPlayers.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No players found matching your criteria
          </Typography>
        </Paper>
      )}

      {/* Add/Edit Player Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingPlayer ? 'Edit Player' : 'Add New Player'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  name="fname"
                  value={formData.fname}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  name="lname"
                  value={formData.lname}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Display Name"
                  name="displayName"
                  value={formData.displayName}
                  onChange={handleInputChange}
                  placeholder="virat.kohli"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Country</InputLabel>
                  <Select
                    name="country"
                    value={formData.country}
                    label="Country"
                    onChange={handleInputChange}
                  >
                    {countries.filter(c => c !== 'All').map(country => (
                      <MenuItem key={country} value={country}>{country}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Role</InputLabel>
                  <Select
                    name="role"
                    value={formData.role}
                    label="Role"
                    onChange={handleInputChange}
                  >
                    {roles.filter(r => r !== 'All').map(role => (
                      <MenuItem key={role} value={role}>{role}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Batting Style"
                  name="battingStyle"
                  value={formData.battingStyle}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Bowling Style"
                  name="bowlingStyle"
                  value={formData.bowlingStyle}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Age"
                  name="age"
                  type="number"
                  value={formData.age}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Jersey Number"
                  name="jerseyNumber"
                  type="number"
                  value={formData.jerseyNumber}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Matches Played"
                  name="matchesPlayed"
                  type="number"
                  value={formData.matchesPlayed}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Total Runs"
                  name="totalRuns"
                  type="number"
                  value={formData.totalRuns}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Total Wickets"
                  name="totalWickets"
                  type="number"
                  value={formData.totalWickets}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Batting Average"
                  name="battingAverage"
                  type="number"
                  step="0.1"
                  value={formData.battingAverage}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Strike Rate"
                  name="strikeRate"
                  type="number"
                  step="0.1"
                  value={formData.strikeRate}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Economy Rate"
                  name="economyRate"
                  type="number"
                  step="0.1"
                  value={formData.economyRate}
                  onChange={handleInputChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Image URL"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  placeholder="https://example.com/player-image.jpg"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingPlayer ? 'Update Player' : 'Add Player'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Players;