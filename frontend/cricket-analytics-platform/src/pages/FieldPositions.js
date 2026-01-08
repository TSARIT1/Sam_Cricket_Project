// src/pages/FieldPositions.js
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Chip,
  Button,
  Tabs,
  Tab,
  Avatar,
  Tooltip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Badge,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  SportsCricket,
  PlayArrow,
  Pause,
  Refresh,
  ZoomIn,
  ZoomOut,
  RotateLeft,
  Update,
  LocationOn,
  Settings,
  Group,
  SwapHoriz,
  TrackChanges,
  Analytics,
  Speed,
  Timeline,
  RadioButtonChecked,
  RadioButtonUnchecked,
  Star,
  StarBorder,
  Favorite,
  FavoriteBorder,
} from '@mui/icons-material';

const INNER_RADIUS = 130;
const BOUNDARY_RADIUS = 210;

const POSITION_COORDS = {
  slip: [-10, -120],
  gully: [-40, -100],
  point: [-80, 0],
  cover: [-60, 40],

  midoff: [-20, 90],
  midon: [20, 90],
  midwicket: [60, 40],
  squareleg: [80, 0],

  fineleg: [100, 60],
  thirdman: [-100, 60],

  longoff: [-40, 140],
  longon: [40, 140],

  deeppoint: [130, 130],
  deepcover: [-100, 100],
  deepmidwicket: [100, 100],
  deepextracover: [-120, 80],
};

// const positionToX = (pos) => POSITION_COORDS[pos]?.[0] ?? 0;
// const positionToY = (pos) => POSITION_COORDS[pos]?.[1] ?? 0;



const normalizePositions = (pos) =>{
  if(!pos) return null;
return pos.toLowerCase().replace(/[\s-]/g,'').trim();
};

// Enhanced API service functions
const fieldPositionAPI = {
  // Get current field positions
  getFieldPositions: async (matchId) => {
    const response = await fetch(`http://localhost:8080/api/cricket/matches/${matchId}/field-positions`);
    if (!response.ok) throw new Error('Failed to fetch field positions');
    return response.json();
  },

  // Update a field position
  updateFieldPosition: async (positionData) => {
    const response = await fetch('http://localhost:8080/api/cricket/matches/field-positions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(positionData),
    });
    if (!response.ok) throw new Error('Failed to update field position');
    return response.json();
  },

  // Apply fielding scenario
  applyFieldingScenario: async (scenarioData) => {
    const response = await fetch('http://localhost:8080/api/cricket/matches/fielding-scenario', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(scenarioData),
    });
    if (!response.ok) throw new Error('Failed to apply fielding scenario');
    return response.json();
  },

  // Get field movements
  getFieldMovements: async (matchId, limit = 50) => {
    const response = await fetch(`http://localhost:8080/api/cricket/matches/${matchId}/field-movements?limit=${limit}`);
    if (!response.ok) throw new Error('Failed to fetch field movements');
    return response.json();
  },

  // Get fielding statistics
  getFieldingStats: async (matchId) => {
    const response = await fetch(`http://localhost:8080/api/cricket/matches/${matchId}/fielding-stats`);
    if (!response.ok) throw new Error('Failed to fetch fielding stats');
    return response.json();
  },

  // Get player fielding performance
  getPlayerFieldingStats: async (matchId, playerId) => {
    const response = await fetch(`http://localhost:8080/api/cricket/matches/${matchId}/players/${playerId}/fielding-performance`);
    if (!response.ok) throw new Error('Failed to fetch player fielding stats');
    return response.json();
  },
};

const getPositionOffset =(positionName) =>{
  const key = normalizePositions(positionName);
  const coords = POSITION_COORDS[key];
  if(!coords){
    console.warn('Unknown field position: ',positionName);
    return null;
  }
  return coords;
};

///////////////////
const FIELD_POSITIONS = [
  'Slip',
  'Gully',
  'Short Leg',
  'Leg Slip',
  'Silly Point',
  'Point',
  'Cover',
  'Mid-off',
  'Mid-on',
  'Mid-wicket',
  'Square Leg',
  'Third Man',
  'Fine Leg',
  'Deep Point',
  'Deep Cover',
  'Long Off',
  'Long On',
  'Deep Mid-wicket'
];

const ChangePositions = ({ fieldingData, isMatchLive, onPositionUpdate, overBall }) => {
  const [localPositions, setLocalPositions] = React.useState({});
  const [fieldingMovements, setFieldingMovements] = useState([]);
  console.log("CHANGE POSITION OVERBALL: ",overBall);

  React.useEffect(() => {
    if (fieldingData?.currentPositions) {
      setLocalPositions(fieldingData.currentPositions);
    }
  }, [fieldingData]);
  const handleLocalPositionChange = (item, newPosition) => {
  const oldPosition = item.position;

  setLocalPositions(prev => ({
    ...prev,
    [item.player.id]: {
      ...prev[item.player.id],
      position: newPosition
    }
  }));

  if (oldPosition && oldPosition !== newPosition) {
    onPositionUpdate({
      playerId: item.player.id,
      playerName: `${item.player.firstName} ${item.player.lastName}`,
      teamName: item.team,
      from: oldPosition,
      to: newPosition,
      overBall: overBall
    });
  }
};

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Change Player Positions (Live)
      </Typography>

      {!isMatchLive && (
        <Typography color="text.secondary">
          Start the match to assign fielding positions
        </Typography>
      )}

      {isMatchLive &&
        Object.values(localPositions)
          .filter(p => p.team === 'teamB') // Australia only
          .map((item) => (
            <Box
              key={item.player.id}
              sx={{ mb: 2, p: 1, borderBottom: '1px solid #eee' }}
            >
              <Typography variant="subtitle1">
                {item.player.firstName} {item.player.lastName}
              </Typography>

              <Typography variant="body2" sx={{ mb: 1 }}>
                Circle: {item.circle}
              </Typography>

              <Select
                size="small"
                fullWidth
                value={item.position}
                onChange={(e) =>
                  handleLocalPositionChange(item,e.target.value)
                }
              >
                {FIELD_POSITIONS.map(pos => (
                  <MenuItem key={pos} value={pos}>
                    {pos}
                  </MenuItem>
                ))}
              </Select>
            </Box>
          ))}
    </Box>
  );
};


const FieldPositions = ({ matchData, players = [], isMatchLive = false, liveFieldingData, overBall, currentDelivery, fieldingMovements = [], onPositionUpdate }) => {

  console.log("FIELD POSITION OVERBALL: ",overBall);
  const allPositions = liveFieldingData?.currentPositions || [];
  const fieldingTeamPositions = Object.values(allPositions)
  .filter(p => p.team === 'teamB' && p.position && p.position !== 'None' && normalizePositions(p.position) in POSITION_COORDS);
  console.log("LIVE FIELDING DATA:", liveFieldingData);
  //console.log("RENDERING FIELDERS: ", fieldingPositions);
  // Field visualization states
  const [matchScenario, setMatchScenario] = useState('powerplay');
  const [isLive, setIsLive] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [activeTab, setActiveTab] = useState(0);
  const [currentOver, setCurrentOver] = useState(0.1);
  const [fieldSettings, setFieldSettings] = useState({
    showNames: true,
    showRoles: true,
    showCircles: true,
    showFieldingRestrictions: true,
    showLiveTracking: true,
    showHeatMap: false,
    showPlayerStats: true,
    showMovementLines: true,
    highlightKeyPlayers: true,
  });

  // Enhanced API data states
  const [fieldingPositions, setFieldingPositions] = useState([]);
  const [fieldingStats, setFieldingStats] = useState({});
  const [playerFieldingStats, setPlayerFieldingStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // New states for enhanced features
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [playerStatsDialog, setPlayerStatsDialog] = useState(false);
  const [heatMapData, setHeatMapData] = useState([]);
  const [favoritePositions, setFavoritePositions] = useState([]);
  const [autoPositionMode, setAutoPositionMode] = useState(false);
  const [movementSpeed, setMovementSpeed] = useState('normal');

  // const [manualPositions, setManualPositions] = useState([]);
  // const [livePositions, setLivePositions] = useState([]);

  // const displayFieldingPositions = useMemo(() => {
  //   if(fieldSettings.showLiveTracking)
  //     return livePositions;
  //   return manualPositions;
  // }, [fieldSettings.showLiveTracking, autoPositionMode, manualPositions, livePositions]);

  // useEffect(() => {
  //   if(!fieldSettings.showLiveTracking && !autoPositionMode){
  //     setFieldingPositions(manualPositions);
  //   }
  // }, [manualPositions, fieldSettings.showLiveTracking, autoPositionMode]);
  const fieldingTeam = React.useMemo(() => {
  if (!fieldingPositions?.length) return null;

  // take the team that appears most in fielding positions
  const teamCount = {};

  fieldingPositions.forEach(f => {
    if (f?.team) {
      teamCount[f.team] = (teamCount[f.team] || 0) + 1;
    }
  });

  return Object.keys(teamCount).sort(
    (a, b) => teamCount[b] - teamCount[a]
  )[0];
}, [fieldingPositions]);


  const mappedFieldingPositions = React.useMemo(() => {
  if (!liveFieldingData?.currentPositions) return [];

  return Object.entries(liveFieldingData.currentPositions).map(
    ([playerId, positionData]) => ({
      playerId: Number(playerId),
      positionName: positionData.position,
      fieldCircle: positionData.circle,
      teamName: positionData.team,
    })
  );
}, [liveFieldingData]);

useEffect(() => {
  if (!fieldSettings.showLiveTracking) return;
  //console.log("FINAL FIELD POSITIONS:", mapped);
  setFieldingPositions(mappedFieldingPositions);

}, [mappedFieldingPositions, fieldSettings.showLiveTracking]);

  // Enhanced Field scenarios data with more details
  const fieldScenarios = {
    powerplay: {
      name: "Power Play (Overs 1-6)",
      restrictions: "Only 2 fielders outside 30-yard circle",
      description: "Aggressive field setting with close catching positions",
      strategy: "Attack with slips and close fielders to take early wickets",
      color: "#ff6b35",
      icon: "⚡",
    },
    middleOvers: {
      name: "Middle Overs (7-40)",
      restrictions: "Max 4 fielders outside circle",
      description: "Balanced field setting for containment and wicket-taking",
      strategy: "Mix of attacking and defensive positions",
      color: "#4ecdc4",
      icon: "⚖️",
    },
    deathOvers: {
      name: "Death Overs (41-50)",
      restrictions: "Max 5 fielders outside circle",
      description: "Defensive field setting to prevent boundaries",
      strategy: "Protect boundaries while maintaining wicket-taking options",
      color: "#45b7d1",
      icon: "🛡️",
    },
    testMatch: {
      name: "Test Match Setup",
      restrictions: "No fielding restrictions",
      description: "Traditional field setting for longer format",
      strategy: "Multiple slips and attacking positions",
      color: "#96ceb4",
      icon: "🏏",
    },
    aggressive: {
      name: "Aggressive Attack",
      restrictions: "3+ slips, attacking positions",
      description: "Ultra-attacking field for wicket-taking",
      strategy: "Multiple catching positions close to bat",
      color: "#ff9999",
      icon: "🎯",
    },
    defensive: {
      name: "Defensive Setup",
      restrictions: "Boundary protection focus",
      description: "Ultra-defensive field to stop runs",
      strategy: "All fielders on boundary in scoring areas",
      color: "#99ccff",
      icon: "🚫",
    }

  };

  // Enhanced field positions with more metadata
  const enhancedFieldingPositionsList = [
    { name: 'Slip', type: 'catching', risk: 'high', impact: 'high', description: 'Catches edges from batsman' },
    { name: 'Gully', type: 'catching', risk: 'medium', impact: 'high', description: 'Between slips and point' },
    { name: 'Point', type: 'saving', risk: 'low', impact: 'medium', description: 'Saves cover drive' },
    { name: 'Cover', type: 'saving', risk: 'low', impact: 'medium', description: 'Off-side fielding' },
    { name: 'Mid-off', type: 'saving', risk: 'low', impact: 'medium', description: 'Straight fielding off-side' },
    { name: 'Mid-on', type: 'saving', risk: 'low', impact: 'medium', description: 'Straight fielding on-side' },
    { name: 'Mid-wicket', type: 'saving', risk: 'low', impact: 'medium', description: 'On-side saving singles' },
    { name: 'Square Leg', type: 'saving', risk: 'low', impact: 'medium', description: 'Leg-side fielding' },
    { name: 'Fine Leg', type: 'saving', risk: 'low', impact: 'low', description: 'Behind square leg side' },
    { name: 'Third Man', type: 'saving', risk: 'low', impact: 'low', description: 'Behind off-side' },
    { name: 'Long Off', type: 'boundary', risk: 'low', impact: 'high', description: 'Deep off-side boundary' },
    { name: 'Long On', type: 'boundary', risk: 'low', impact: 'high', description: 'Deep on-side boundary' },
    { name: 'Deep Square', type: 'boundary', risk: 'low', impact: 'high', description: 'Deep leg-side boundary' },
    { name: 'Deep Cover', type: 'boundary', risk: 'low', impact: 'high', description: 'Deep off-side boundary' },
    { name: 'Sweeper', type: 'boundary', risk: 'low', impact: 'medium', description: 'Covering large boundary area' }
  ];

  useEffect(() => {
  if (!fieldSettings.currentPositions) return;
  if(!liveFieldingData.currentPositions) return;
 
  const mapped = Object.values(liveFieldingData.currentPositions).map(fp => ({
    id: fp.player.id,
    playerId: fp.player.id,
    playerName: fp.player.name,
    teamName: fp.team,
    positionName: fp.position,
    fieldCircle: fp.circle,
    // xCoordinate: positionToX(fp.position),
    // yCoordinate: positionToY(fp.position),
  }));

  //if(!fieldSettings.showLiveTracking && !autoPositionMode){
  setFieldingPositions(mapped);
  
}, [liveFieldingData, fieldSettings.showLiveTracking]);

  // Load initial data
  useEffect(() => {
    if (matchData?.id) {
      loadFieldingData();
      generateHeatMapData();
    }
  }, [matchData?.id]);

  // Update from match data
  useEffect(() => {
    if (matchData) {
      setCurrentOver(matchData.currentOver || 0.1);
      setIsLive(matchData.isLive || false);
      
      // Update match scenario based on current over
      if (matchData.currentOver <= 6) {
        setMatchScenario('powerplay');
      } else if (matchData.currentOver <= 40) {
        setMatchScenario('middleOvers');
      } else {
        setMatchScenario('deathOvers');
      }
    }
  }, [matchData]);

  // Enhanced auto-refresh when live
  useEffect(() => {
    if (!isLive || !isMatchLive) return;

    const interval = setInterval(() => {
      loadFieldingData();
      // if (autoPositionMode) {
      //   optimizeFieldPositions();
      // }
    }, movementSpeed === 'fast' ? 2000 : movementSpeed === 'slow' ? 8000 : 5000);

    return () => clearInterval(interval);
  }, [isLive, isMatchLive, autoPositionMode, movementSpeed]);

  // Enhanced API functions
  const loadFieldingData = async () => {
    if(fieldSettings.showLiveTracking) return;
    if (!matchData?.id) return;
    
    try {
      setLoading(true);
      setError(null);

      const [positions, movements, stats] = await Promise.all([
        fieldPositionAPI.getFieldPositions(matchData.id),
        fieldPositionAPI.getFieldMovements(matchData.id, 100),
        fieldPositionAPI.getFieldingStats(matchData.id),
      ]);
      if(!fieldSettings.showLiveTracking){
        setFieldingPositions(positions || []);
      }
      
      if(!fieldSettings.showLiveTracking){
        setFieldingMovements(movements || []);
      }
      
      setFieldingStats(stats || {});

      // Load individual player stats
      if (positions && positions.length > 0) {
        loadPlayerFieldingStats(positions);
      }

      // Notify parent component
      if (onFieldingUpdate) {
        onFieldingUpdate(positions);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error loading fielding data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPlayerFieldingStats = async (positions) => {
    const stats = {};
    for (const position of positions) {
      if (!position?.playerId) continue;
      try {
        const playerStats = await fieldPositionAPI.getPlayerFieldingStats(matchData.id, position.playerId);
        stats[position.playerId] = playerStats;
      } catch (err) {
        console.warn(`Could not load stats for player ${position.playerId}`);
      }
    }
    setPlayerFieldingStats(stats);
  };

  // Position percentage
//   const positionToX = (pos) => {
//   const map = {
//     'Slip': '48%',
//     'Gully': '44%',
//     'Point': '30%',
//     'Cover': '25%',
//     'Mid-off': '40%',
//     'Mid-on': '60%',
//     'Mid-wicket': '70%',
//     'Square Leg': '75%',
//     'Fine Leg': '85%',
//     'Third Man': '15%',
//     'Long Off': '35%',
//     'Long On': '65%'
//   };
//   return map[pos] || '50%';
// };

// const positionToY = (pos) => {
//   const map = {
//     'Slip': '35%',
//     'Gully': '38%',
//     'Point': '45%',
//     'Cover': '50%',
//     'Mid-off': '55%',
//     'Mid-on': '55%',
//     'Mid-wicket': '50%',
//     'Square Leg': '45%',
//     'Fine Leg': '60%',
//     'Third Man': '60%',
//     'Long Off': '70%',
//     'Long On': '70%'
//   };
//   return map[pos] || '50%';
// };

  const handleApplyScenario = async (scenario) => {
    try {
      setLoading(true);
      const result = await fieldPositionAPI.applyFieldingScenario({
        matchId: matchData.id,
        fieldingScenario: scenario,
        overNumber: currentOver,
      });
      
      setFieldingPositions(result || []);
      setMatchScenario(scenario);
      setSuccess(`Applied ${fieldScenarios[scenario]?.name || scenario} successfully`);
      loadFieldingData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

const handlePositionUpdate = (item, newPosition) => {
  const oldPosition = localPositions[item.player.id]?.position;
 
  setLocalPositions(prev => ({
    ...prev,
    [player.id]: {
      ...prev[player.id],
      position: newPosition
    }
  }));
   
  if (oldPosition && oldPosition !== newPosition) {
    handlePositionChange({
      playerId: player.id,
      playerName: `${player.firstName} ${player.lastName}`,
      teamName: player.team,
      from: oldPosition,
      to: newPosition
    });
  }
};

  // New enhanced functions
  const optimizeFieldPositions = () => {
    // AI-powered field position optimization
    // const optimizedPositions = [...fieldingPositions];
    // optimizedPositions.forEach((position, index) => {
    //   if (position && Math.random() > 0.5) {
    //     const suggestedPosition = getOptimalPosition(position);
    //     if (suggestedPosition !== position.positionName) {
    //       handleUpdatePosition(position.playerId, suggestedPosition);
    //     }
    //   }
    // });
    return;
  };

  // const getOptimalPosition = (currentPosition) => {
  //   // Simple AI logic for position optimization
  //   const positionTypes = {
  //     'powerplay': ['Slip', 'Gully', 'Point', 'Cover'],
  //     'middleOvers': ['Cover', 'Mid-off', 'Mid-on', 'Mid-wicket'],
  //     'deathOvers': ['Long Off', 'Long On', 'Deep Square', 'Deep Cover']
  //   };
    
  //   const suggestedPositions = positionTypes[matchScenario] || enhancedFieldingPositionsList.map(p => p.name);
  //   return suggestedPositions[Math.floor(Math.random() * suggestedPositions.length)];
  // };

  const generateHeatMapData = () => {
    // Generate simulated heat map data based on fielding positions
    const heatMap = [];
    for (let i = 0; i < 10; i++) {
      heatMap.push({
        x: Math.random() * 80 + 10,
        y: Math.random() * 80 + 10,
        intensity: Math.random() * 100,
        type: ['catch', 'save', 'stop'][Math.floor(Math.random() * 3)]
      });
    }
    setHeatMapData(heatMap);
  };

  const toggleFavoritePosition = (positionName) => {
    if (!positionName) return;
    setFavoritePositions(prev => 
      prev.includes(positionName) 
        ? prev.filter(p => p !== positionName)
        : [...prev, positionName]
    );
  };

  const handlePlayerClick = (player) => {
    if (player && player.playerId) {
      setSelectedPlayer(player);
      setPlayerStatsDialog(true);
    } else {
      console.warn('Invalid player data:', player);
      setError('Invalid player data selected');
    }
  };

  // Enhanced Field Visualization with new features
  const FieldVisualization = () => {
    const showLiveFielding = fieldSettings.showLiveTracking && fieldingPositions.length > 0;

const stableFieldingPositions = React.useMemo(() => {
  if (!Array.isArray(fieldingPositions) || fieldingPositions.length === 0) {
    return [];
  }
  return fieldingPositions
    .filter(f => {
      if (!f?.playerId || !f?.positionName) return false;
      const key = normalizePositions(f.positionName);
      return Boolean(POSITION_COORDS[key]);
    })
    .sort((a, b) => a.playerId - b.playerId);
}, [fieldingPositions]);  

//////////////////////////////////////

    
    return (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Update />
              {showLiveFielding ? 'Live Fielding Positions' : 'Field Positions Visualization'}
              {fieldSettings.highlightKeyPlayers && <Star sx={{ color: 'gold', fontSize: 20 }} />}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip 
                label={isLive && isMatchLive ? "LIVE MATCH" : "DEMO MODE"} 
                color={isLive && isMatchLive ? "error" : "default"} 
                size="small" 
              />
              {autoPositionMode && (
                <Chip 
                  label="AI OPTIMIZED" 
                  color="success" 
                  size="small"
                  icon={<TrackChanges />}
                />
              )}
            </Box>
          </Box>
          
          {loading && <LinearProgress sx={{ mb: 2 }} />}
          
          <Box sx={{ 
            position: 'relative', 
            width: '100%', 
            height: 500, 
            bgcolor: '#2e7d32', 
            borderRadius: 2, 
            overflow: 'hidden',
            border: '2px solid #1b5e20'
          }}>
            
            {/*Pitch*/}
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 20,
                height: 200,
                transform: 'translate(-50%,-50%)',
                bgcolor: '#8d6e63',
                border: '2px solid #5d4037'
              }}
            >
                {/* Creases */}
                <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, bgcolor: 'white' }} />
                <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, bgcolor: 'white' }} />

                {/* Stumps */}
                <Box sx={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 0.5 }}>
                  {[1, 2, 3].map(i => (
                    <Box key={i} sx={{ width: 2, height: 20, bgcolor: 'white' }} />
                  ))}
                </Box>
                <Box sx={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 0.5 }}>
                  {[1, 2, 3].map(i => (
                    <Box key={i} sx={{ width: 2, height: 20, bgcolor: 'white' }} />
                  ))}
                </Box>
              </Box>  

              {/* 30-yard circle */}
              {fieldSettings.showFieldingRestrictions && (
                <Box
                sx={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: 300,
                  height: 300,
                  borderRadius: '50%',
                  border: '2px dashed rgba(255,255,255,0.4)',
                  transform: 'translate(-50%,-50%)',
                  pointerEvents: 'none',
                }}
                />
              )}

              {/* Boundary Circle */}
              <Box 
              sx ={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 490,
                height: 490,
                transform: 'translate(-50%,-50%)',
                borderRadius: '50%',
                border: '3px solid rgba(255,255,255,0.9)',
                pointerEvents: 'none',
              }}
              />

              {/* Fielders */}
              
              {fieldingPositions
              .filter((fielder) => {
                if(!fielder) return false;
                
                //if (fielder.team != fieldingTeam) return false;
                if(!fielder.positionName) return false;
                const positionName = fielder.positionName;
                const key = normalizePositions(positionName);
                return Boolean(POSITION_COORDS[key]);
                //const coords = POSITION_COORDS[key];
              })
              .map((fielder) => {
                const positionName = fielder.positionName || fielder.position;
                const key = normalizePositions(positionName);
                const coords = POSITION_COORDS[key];
                if(!coords) return null;
                const [x,y] = POSITION_COORDS[key];

                console.log('RENDERING: ',fielder.playerName,positionName,coords);
                
                const isFavorite = favoritePositions.includes(fielder.positionName);
                const playerStats = playerFieldingStats[fielder.playerId];
                const isKeyPlayer = fieldSettings.highlightKeyPlayers && playerStats?.performanceRating > 7;
                
                return (
                  <Tooltip 
                    key={`${fielder.playerId}`} 
                    title={
                      <Box>
                        <Typography variant="subtitle2">{fielder.playerName || 'Unknown Player'}</Typography>
                        <Typography variant="body2">Position: {fielder.positionName || 'Unknown'}</Typography>
                        <Typography variant="body2">Team: {fielder.teamName || 'Unknown Team'}</Typography>
                        {playerStats && (
                          <>
                            <Typography variant="body2">Rating: {playerStats.performanceRating}/10</Typography>
                            <Typography variant="body2">Catches: {playerStats.catches || 0}</Typography>
                          </>
                        )}
                      </Box>
                    }
                    arrow
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translate(-50%, -50%) scale(1.3)',
                        },
                      }}
                      onClick={() => handlePlayerClick(fielder)}
                    >
                      {fieldSettings.showCircles && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: isKeyPlayer ? 70 : 60,
                            height: isKeyPlayer ? 70 : 60,
                            borderRadius: '50%',
                            border: `2px dashed ${
                              fielder.fieldCircle === 'inner' ? 
                              'rgba(255,255,255,0.5)' : 'rgba(255,215,0,0.5)'
                            }`,
                            opacity: 0.6,
                            animation: isKeyPlayer ? 'pulse 2s infinite' : 'none',
                            '@keyframes pulse': {
                              '0%': { transform: 'translate(-50%, -50%) scale(1)' },
                              '50%': { transform: 'translate(-50%, -50%) scale(1.1)' },
                              '100%': { transform: 'translate(-50%, -50%) scale(1)' },
                            }
                          }}
                        />
                      )}
                      <Badge
                        badgeContent={isFavorite ? "★" : 0}
                        color="warning"
                        overlap="circular"
                      >
                        <Avatar
                          sx={{
                            bgcolor: fielder.teamName === 'TeamA' ? '#1976d2' : '#d32f2f',
                            width: isKeyPlayer ? 45 : 40,
                            height: isKeyPlayer ? 45 : 40,
                            border: `2px solid ${isKeyPlayer ? 'gold' : 'white'}`,
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            boxShadow: isKeyPlayer ? '0 0 10px gold' : 'none',
                          }}
                        >
                          {fieldSettings.showNames ? 
                            (fielder.playerName?.split(' ').map(n => n[0]).join('') || 'F') : 'F'
                          }
                        </Avatar>
      
                      </Badge>
                      {fieldSettings.showRoles && (
                        <Typography
                          variant="caption"
                          sx={{
                            position: 'absolute',
                            top: '100%',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            color: 'white',
                            fontWeight: 'bold',
                            textShadow: '1px 1px 2px black',
                            whiteSpace: 'nowrap',
                            mt: 0.5,
                            maxWidth: 80,
                            textOverflow: 'ellipsis',
                            overflow: 'hidden',
                            bgcolor: 'rgba(0,0,0,0.7)',
                            px: 0.5,
                            borderRadius: 1,
                          }}
                        >
                          {fielder.positionName || 'Position'}
                        </Typography>
                      )}
                    </Box>
                    
                  </Tooltip>
                );
              })}

              {/* Movement Lines */}
              {fieldSettings.showMovementLines && fieldingMovements.slice(0, 5).map((movement, index) => (
                <Box
                  key={index}
                  sx={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: '2px',
                    height: '100px',
                    bgcolor: 'rgba(255,255,0,0.5)',
                    transform: `rotate(${index * 45}deg)`,
                    animation: 'fade 2s infinite',
                    '@keyframes fade': {
                      '0%': { opacity: 0.3 },
                      '50%': { opacity: 0.8 },
                      '100%': { opacity: 0.3 },
                    }
                  }}
                />
              ))}

              {/* Fielding restriction info */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 20,
                  left: 20,
                  bgcolor: 'rgba(0,0,0,0.8)',
                  color: 'white',
                  p: 1,
                  borderRadius: 1,
                  fontSize: '0.8rem',
                  border: `2px solid ${fieldScenarios[matchScenario]?.color || '#fff'}`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                  <span>{fieldScenarios[matchScenario]?.icon}</span>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                    {showLiveFielding ? 'Live Fielding Tracking' : fieldScenarios[matchScenario]?.name}
                  </Typography>
                </Box>
                <Typography variant="caption">
                  {fieldScenarios[matchScenario]?.restrictions}
                </Typography>
              </Box>

              {/* Match progress and stats */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 20,
                  right: 20,
                  bgcolor: 'rgba(0,0,0,0.8)',
                  color: 'white',
                  p: 1,
                  borderRadius: 1,
                  fontSize: '0.8rem',
                  minWidth: 120,
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  Over: {currentOver.toFixed(1)}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="caption">Inner: {fieldingStats.innerFielders || 0}</Typography>
                  <Typography variant="caption">Outer: {fieldingStats.outerFielders || 0}</Typography>
                </Box>
                <Typography variant="caption">Total: {fieldingStats.totalFielders || 0}</Typography>
              </Box>
            </Box>

          {/* Enhanced Progress bar for match */}
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2">
                Match Progress: {currentOver.toFixed(1)} / {matchData?.totalOvers || 50} Overs
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {((currentOver / (matchData?.totalOvers || 50)) * 100).toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={(currentOver / (matchData?.totalOvers || 50)) * 100} 
              sx={{ 
                height: 8, 
                borderRadius: 4,
                bgcolor: 'grey.300',
                '& .MuiLinearProgress-bar': {
                  bgcolor: fieldScenarios[matchScenario]?.color || 'primary.main',
                }
              }}
            />
          </Box>
        </CardContent>
      </Card>
    );
  };

  // Enhanced Fielding History with filters
  const FieldingHistory = ({fieldMovements, loading}) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Timeline />
            Fielding Position Changes & Movements
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              onClick={loadFieldingData} 
              startIcon={<Refresh />}
              disabled={loading}
              size="small"
            >
              Refresh
            </Button>
            <Chip 
              label={`${fieldingMovements.length} movements`} 
              size="small" 
              variant="outlined" 
            />
          </Box>
        </Box>
        
        {loading && <LinearProgress sx={{ mb: 2 }} />}
        
        <TableContainer sx={{ maxHeight: 400 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Player</TableCell>
                <TableCell>From → To</TableCell>
                <TableCell>Over.Ball</TableCell>
                <TableCell>Time</TableCell>
                <TableCell>Team</TableCell>
                <TableCell>Type</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fieldingMovements.map((movement, index) => (
                <TableRow 
                  key={movement.id || index}
                  sx={{ 
                    '&:hover': { bgcolor: 'action.hover' },
                    animation: index < 3 ? 'highlight 2s ease-in-out' : 'none',
                    '@keyframes highlight': {
                      '0%': { bgcolor: 'rgba(255,255,0,0.3)' },
                      '100%': { bgcolor: 'transparent' },
                    }
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 24, height: 24, fontSize: '0.7rem' }}>
                        {movement.playerName?.split(' ').map(n => n[0]).join('') || 'P'}
                      </Avatar>
                      <Box>
                        <Typography variant="body2">{movement.playerName || 'Unknown Player'}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {movement.movementType || 'Tactical'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip label={movement.fromPosition || 'Start'} size="small" variant="outlined" />
                      <SwapHoriz sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Chip label={movement.toPosition || 'End'} size="small" color="primary" />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={movement.overBall || '-'} 
                      size="small" 
                      variant="outlined"
                      color="info"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {movement.timestamp ? new Date(movement.timestamp).toLocaleTimeString() : 'N/A'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {movement.timestamp ? new Date(movement.timestamp).toLocaleDateString() : 'No date'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={movement.teamName || 'Team A'} 
                      size="small"
                      color={movement.teamName === 'TeamA' ? 'primary' : 'secondary'}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={movement.movementType || 'Manual'} 
                      size="small"
                      variant="outlined"
                      color={
                        movement.movementType === 'tactical' ? 'primary' :
                        movement.movementType === 'strategic' ? 'secondary' : 'default'
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {fieldingMovements.length === 0 && !loading && (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
            No fielding position changes recorded
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  // Enhanced Field Stats with more metrics
  const FieldStats = () => (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Analytics />
              Fielding Statistics
            </Typography>
            {loading && <LinearProgress sx={{ mb: 2 }} />}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Inner Circle Fielders:</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip label={fieldingStats.innerFielders || 0} color="primary" size="small" />
                  <CircularProgress 
                    size={20} 
                    value={((fieldingStats.innerFielders || 0) / (fieldingStats.totalFielders || 1)) * 100} 
                    variant="determinate" 
                  />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Outer Circle Fielders:</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip label={fieldingStats.outerFielders || 0} color="secondary" size="small" />
                  <CircularProgress 
                    size={20} 
                    value={((fieldingStats.outerFielders || 0) / (fieldingStats.totalFielders || 1)) * 100} 
                    variant="determinate" 
                    color="secondary"
                  />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Total Fielders:</Typography>
                <Chip label={fieldingStats.totalFielders || 0} color="success" size="small" />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Position Changes:</Typography>
                <Chip label={fieldingStats.positionChanges || 0} color="info" size="small" />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Avg. Change Rate:</Typography>
                <Chip 
                  label={`${((fieldingStats.positionChanges || 0) / (currentOver || 1)).toFixed(1)}/over`} 
                  size="small" 
                  variant="outlined" 
                />
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Speed />
              Match Situation
            </Typography>
            {loading && <LinearProgress sx={{ mb: 2 }} />}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Current Over:</Typography>
                <Chip label={currentOver.toFixed(1)} color="info" size="small" />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Scenario:</Typography>
                <Chip 
                  label={fieldScenarios[fieldingStats.currentScenario]?.name || fieldScenarios[matchScenario]?.name} 
                  variant="outlined" 
                  size="small" 
                  sx={{ 
                    bgcolor: fieldScenarios[matchScenario]?.color || 'default',
                    color: 'white'
                  }}
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Tracking Mode:</Typography>
                <Chip 
                  label={fieldSettings.showLiveTracking ? "LIVE TRACKING" : "STATIC VIEW"} 
                  color={fieldSettings.showLiveTracking ? "success" : "default"} 
                  size="small" 
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Match Status:</Typography>
                <Chip 
                  label={isLive && isMatchLive ? "ACTIVE MATCH" : "DEMO"} 
                  color={isLive && isMatchLive ? "error" : "default"} 
                  size="small" 
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>AI Optimization:</Typography>
                <Chip 
                  label={autoPositionMode ? "ACTIVE" : "INACTIVE"} 
                  color={autoPositionMode ? "success" : "default"} 
                  size="small" 
                />
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  // Fixed Player Statistics Dialog
  const PlayerStatsDialog = () => (
    <Dialog open={playerStatsDialog} onClose={() => setPlayerStatsDialog(false)} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ width: 32, height: 32 }}>
            {selectedPlayer?.playerName?.split(' ').map(n => n[0]).join('') || 'P'}
          </Avatar>
          Player Statistics - {selectedPlayer?.playerName || 'Unknown Player'}
        </Box>
      </DialogTitle>
      <DialogContent>
        {selectedPlayer ? (
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">Current Position</Typography>
                <Typography variant="h6">{selectedPlayer.positionName}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">Team</Typography>
                <Chip label={selectedPlayer.teamName} size="small" />
              </Grid>
              <Grid item xs={12}>
                <Divider sx={{ my: 1 }} />
              </Grid>
              <Grid item xs={4}>
                <Typography variant="subtitle2" color="text.secondary">Fielding Circle</Typography>
                <Chip 
                  label={selectedPlayer.fieldCircle} 
                  size="small"
                  color={selectedPlayer.fieldCircle === 'inner' ? 'primary' : 'secondary'}
                />
              </Grid>
              <Grid item xs={4}>
                <Typography variant="subtitle2" color="text.secondary">Performance</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Star sx={{ color: 'gold', fontSize: 16 }} />
                  <Typography>{(playerFieldingStats[selectedPlayer.playerId]?.performanceRating || 5).toFixed(1)}</Typography>
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Typography variant="subtitle2" color="text.secondary">Movements</Typography>
                <Typography>{fieldingMovements.filter(m => m.playerId === selectedPlayer.playerId).length}</Typography>
              </Grid>
            </Grid>
            
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>Position History</Typography>
              <List dense>
                {fieldingMovements
                  .filter(m => m.playerId === selectedPlayer.playerId)
                  .slice(0, 5)
                  .map((movement, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <SwapHoriz />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${movement.fromPosition} → ${movement.toPosition}`}
                        secondary={`Over ${movement.over}.${movement.ball}`}
                      />
                    </ListItem>
                  ))}
              </List>
            </Box>
          </Box>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">
              No player data available
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setPlayerStatsDialog(false)}>Close</Button>
        {selectedPlayer && (
          <Button 
            variant="contained" 
            onClick={() => {
              toggleFavoritePosition(selectedPlayer.positionName);
              setPlayerStatsDialog(false);
            }}
          >
            {favoritePositions.includes(selectedPlayer.positionName) ? 'Unfavorite' : 'Favorite'} Position
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );

  // Enhanced Fielding Analysis with more insights
  const FieldingAnalysis = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              🛡️ Fielding Strategy
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {fieldScenarios[matchScenario]?.description}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>Strategy:</Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>
                {fieldScenarios[matchScenario]?.strategy}
              </Typography>
              
              <Typography variant="subtitle2" gutterBottom>Key Positions:</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {enhancedFieldingPositionsList
                  .filter(pos => pos.type === 'catching' || (matchScenario === 'deathOvers' && pos.type === 'boundary'))
                  .slice(0, 4)
                  .map((pos, index) => (
                    <Chip 
                      key={index}
                      label={pos.name} 
                      size="small" 
                      color={pos.type === 'catching' ? 'error' : 'primary'}
                      variant="outlined"
                    />
                  ))}
              </Box>

              <Typography variant="subtitle2" gutterBottom>Recommended Changes:</Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <RadioButtonChecked sx={{ color: 'success.main', fontSize: 16 }} />
                  </ListItemIcon>
                  <ListItemText primary="Consider adding extra slip for new batter" />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <RadioButtonChecked sx={{ color: 'warning.main', fontSize: 16 }} />
                  </ListItemIcon>
                  <ListItemText primary="Move fine leg squarer for this bowler" />
                </ListItem>
              </List>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              ⚙️ Quick Actions
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" gutterBottom>Fielding Scenarios</Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {Object.entries(fieldScenarios).map(([key, scenario]) => (
                    <Button
                      key={key}
                      variant={matchScenario === key ? "contained" : "outlined"}
                      onClick={() => handleApplyScenario(key)}
                      disabled={loading}
                      sx={{ 
                        justifyContent: 'flex-start',
                        borderColor: scenario.color,
                        color: matchScenario === key ? 'white' : scenario.color,
                        bgcolor: matchScenario === key ? scenario.color : 'transparent',
                        '&:hover': {
                          bgcolor: matchScenario === key ? scenario.color : `${scenario.color}20`,
                        }
                      }}
                      startIcon={<span>{scenario.icon}</span>}
                    >
                      {scenario.name}
                    </Button>
                  ))}
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" gutterBottom>AI Optimization</Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={autoPositionMode}
                        onChange={(e) => setAutoPositionMode(e.target.checked)}
                        color="success"
                      />
                    }
                    label="Auto Optimize"
                  />
                  <FormControl size="small">
                    <InputLabel>Speed</InputLabel>
                    <Select
                      value={movementSpeed}
                      label="Speed"
                      onChange={(e) => setMovementSpeed(e.target.value)}
                      disabled={!autoPositionMode}
                    >
                      <MenuItem value="slow">Slow</MenuItem>
                      <MenuItem value="normal">Normal</MenuItem>
                      <MenuItem value="fast">Fast</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" gutterBottom>Favorite Positions</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {favoritePositions.slice(0, 5).map((position, index) => (
                    <Chip
                      key={index}
                      label={position}
                      size="small"
                      onDelete={() => toggleFavoritePosition(position)}
                      deleteIcon={<Favorite sx={{ fontSize: 16 }} />}
                      color="warning"
                      variant="outlined"
                    />
                  ))}
                  {favoritePositions.length === 0 && (
                    <Typography variant="caption" color="text.secondary">
                      No favorite positions yet
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.1, 2));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.1, 0.5));
  };

  const handleResetView = () => {
    setZoom(1);
  };

  const handleLiveToggle = () => {
    setIsLive(!isLive);
  };

  const handleCloseSnackbar = () => {
    setError(null);
    setSuccess(null);
  };

  ////////////////////////
  

 const handlePositionChange = (payload) => {
  onPositionUpdate(payload);
 }

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
        Field Positions & Live Tracking
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
        Real-time field placement visualization and live match tracking with AI optimization
      </Typography>

      {/* Notifications */}
      <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
      
      <Snackbar open={!!success} autoHideDuration={4000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      {/* Enhanced Controls */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Field Scenario</InputLabel>
              <Select
                value={matchScenario}
                label="Field Scenario"
                onChange={(e) => handleApplyScenario(e.target.value)}
                disabled={loading || (isLive && isMatchLive)}
              >
                {Object.entries(fieldScenarios).map(([key, scenario]) => (
                  <MenuItem key={key} value={key}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <span>{scenario.icon}</span>
                      {scenario.name}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isLive}
                    onChange={handleLiveToggle}
                    color="primary"
                    disabled={isMatchLive}
                  />
                }
                label="Live Updates"
              />
              
              <IconButton onClick={handleZoomIn} color="primary">
                <ZoomIn />
              </IconButton>
              
              <IconButton onClick={handleZoomOut} color="primary">
                <ZoomOut />
              </IconButton>
              
              <IconButton onClick={handleResetView} color="primary">
                <RotateLeft />
              </IconButton>
              
              <IconButton onClick={loadFieldingData} color="primary" disabled={loading}>
                <Refresh />
              </IconButton>

              <IconButton 
                onClick={() => setFieldSettings(prev => ({ ...prev, showHeatMap: !prev.showHeatMap }))}
                color={fieldSettings.showHeatMap ? "secondary" : "default"}
              >
                <TrackChanges />
              </IconButton>
              
              <Typography variant="body2" sx={{ minWidth: 60 }}>
                Zoom: {Math.round(zoom * 100)}%
              </Typography>

              <Chip 
                label={`Over: ${currentOver.toFixed(1)}`} 
                color="info" 
                variant="outlined" 
              />
            </Box>
          </Grid>

          <Grid item xs={12} md={3}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={fieldSettings.showNames}
                    onChange={(e) => setFieldSettings(prev => ({ ...prev, showNames: e.target.checked }))}
                    size="small"
                  />
                }
                label="Names"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={fieldSettings.showLiveTracking}
                    onChange={(e) => setFieldSettings(prev => ({ ...prev, showLiveTracking: e.target.checked }))}
                    size="small"
                  />
                }
                label="Live Track"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={fieldSettings.highlightKeyPlayers}
                    onChange={(e) => setFieldSettings(prev => ({ ...prev, highlightKeyPlayers: e.target.checked }))}
                    size="small"
                  />
                }
                label="Stars"
              />
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab icon={<LocationOn />} label="Field Visualization" />
          <Tab icon={<Analytics />} label="Field Statistics" />
          <Tab label ="Change Position" />
          <Tab icon={<Timeline />} label="Position History" />
          <Tab icon={<Settings />} label="Field Analysis" />
        </Tabs>
      </Paper>

      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FieldVisualization
            positions={fieldingTeamPositions}
            isMatchLive={isMatchLive} 
            //overBall={overBall}
            fieldingMovements={fieldingMovements}/>
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FieldStats />
          </Grid>
        </Grid>
      )}
      
      {activeTab === 2 && (
        <Grid container spacing ={3}>
          <Grid item xs={12}>
            <ChangePositions 
            fieldingData={liveFieldingData}
            isMatchLive={isMatchLive}
            overBall={overBall}
            onPositionUpdate={handlePositionChange}
            />
          </Grid>
        </Grid>
      )}

      {activeTab === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FieldingHistory
            movements={fieldingMovements}
            overBall={overBall}
            //loading={loading}
            loadFieldingData={loadFieldingData} />
          </Grid>
        </Grid>
      )}

      {activeTab === 4 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FieldingAnalysis />
          </Grid>
        </Grid>
      )}

      <PlayerStatsDialog />
    </Box>
  );
};

export default FieldPositions;