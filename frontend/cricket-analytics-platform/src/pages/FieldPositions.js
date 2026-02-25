// src/pages/FieldPositions.js
import React, { useState, useEffect, useMemo, useRef } from 'react';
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
import TrackChangesIcon from '@mui/icons-material/TrackChanges'
import { cricketAPI } from '../services/api';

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

///////////////////////

export function classifyFielders(fielders = []) {
  //alert("classifyFielders Called");
  console.log("FIELDERS RECEIVED: ",fielders);
  console.log("CALSSIFY INPUT: ",fielders);
  let inner = 0;
  let outer = 0;

  fielders.forEach(f => {
    if (!Array.isArray(f.coords)) return;

    const [x, y] = f.coords;
    const distance = Math.sqrt(x * x + y * y);

    if (distance <= 30) inner++;
    else outer++;
  });

  return {
    innerFielders: inner,
    outerFielders: outer,
    totalFielders: inner + outer
  };
}

export function resolveFieldingStats({
  fielders,
  previousFielders,
  ballByBall,
  matchConfig
}){
  console.log("resolveFieldingStatsCalled");
  console.log("About to call classifyFielders ",fielders);
  const {innerFielders, outerFielders, totalFielders} = classifyFielders(fielders);

  return{
    innerFielders,
    outerFielders,
    totalFielders,
    positionChanges: 0,
    currentScenario: matchConfig?.currentScenario || "POWERPLAY"
  };
}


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

const randomBetween = (min, max) => Math.random() * (max - min) * min;

const RUN_DIRECTION_PRESETS = {
  offSide: {
    baseAngle: -30,
    spread: 20,
    distance: 140
  },
  legSide: {
    baseAngle: 30,
    spread: 20,
    distance: 140
  },
  straight: {
    baseAngle: 0,
    spread: 10,
    distance: 160
  }
};

const INNER_CIRCLE = ['Slip', 'Gully', 'Silly Point', 'Short Leg', 'Point', 'Cover', 'Mid-off', 'Mid-on','Mid-wicket', 'Square Leg'];
const OUTER_CIRCLE = ['Third Man', 'Fine Leg', 'Deep Point', 'Deep Cover', 'Long Off', 'Long On', 'Deep Mid-wicket','Deep Square Leg', 'Sweeper Cover', 'Sweeper Leg'];


const ChangePositions = ({ fieldingData, fieldingTeamKey, currentInnings, isMatchLive, onPositionUpdate, overBall}) => {
  console.log("ChangePositions Rendered with data: ",fieldingData);
  const [localPositions, setLocalPositions] = React.useState({});
  const [fieldingMovements, setFieldingMovements] = useState([]);
  console.log("CHANGE POSITION OVERBALL: ",overBall);

  React.useEffect(() => {
  if (!fieldingData?.currentPositions) return;

  const mappedPositions = {};
  Object.values(fieldingData.currentPositions).forEach(item => {
    mappedPositions[item.player.id] = item;
  });

  console.log("Mapped Local Positions: ", mappedPositions);

  setLocalPositions(mappedPositions);

  console.log("Local Positions Set: ", localPositions);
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
console.log("Fiedling Team Key in ChangePositions: ",fieldingTeamKey);
console.log("TEAMS in localPsositions: ",Object.values(localPositions).map(p => p.team));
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
          .filter(p => p.team === fieldingTeamKey) 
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
                value={localPositions[item.player.id]?.position || ""}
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


const FieldPositions = ({ matchData, players = [], isMatchLive = false, liveFieldingData, 
  overBall, currentDelivery, fieldingMovements = [], onPositionUpdate, currentInnings, fieldingTeamKey, recentBalls, trejactoryCacheRef, pitchCacheRef}) => {
  

const [fieldingOverrides, setFieldingOverrides] = React.useState({});
  // Ball Tracking
  const [fieldView, setFieldView] = React.useState("FIELD");

  console.log("FIELD POSITION OVERBALL: ",overBall);
  const allPositions = liveFieldingData?.currentPositions || [];
  
  const fieldingTeamPositions = useMemo(() => {
    if(!players || players.length === 0) return [];

    return players.filter(p => p.fieldingPosition)
    .map((p, idx) => ({
      playerId: p.id ?? idx,
      playerName: p.name,
      positionName: p.fieldingPosition
    }));
  }, [players]);

  console.log("LIVE FIELDING DATA:", liveFieldingData);
  //console.log("RENDERING FIELDERS: ", fieldingPositions);
  // Field visualization states
  const [matchScenario, setMatchScenario] = useState(null);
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

  // Ball Trejactory
  const RUN_TRAJECTORY_MAP = {
  1: { angle: 35, spread: 25, distance: 120, color: "#ffffff" },
  2: { angle: 40, spread: 30, distance: 150, color: "#4fc3f7" },
  3: { angle: 45, spread: 35, distance: 170, color: "#81c784" },
  4: { angle: 50, spread: 40, distance: 210, color: "#ffca28" },
  6: { angle: 55, spread: 45, distance: 260, color: "#e53935" }
};

const PITCH_HEIGHT = 180;
const buildTrejactoryPath = (angle, distance) => {
  const cx = 500;
  const cy = 250 - PITCH_HEIGHT / 2 + 15;

  const rad = (angle * Math.PI) / 180;

  const ex = cx + Math.cos(rad) * distance;
  const ey = cy - Math.sin(rad) * distance;

  const mx = (cx + ex) / 2;
  const my = cy - distance * 0.4;

  return `M ${cx} ${cy} Q ${mx} ${my}, ${ex} ${ey}`;
};

const trejactories = useMemo(() => {
  return recentBalls
    .filter(ball => RUN_TRAJECTORY_MAP[ball.runs])
    .map((ball, index) => {
      const preset = RUN_TRAJECTORY_MAP[ball.runs];

      if(!trejactoryCacheRef.current[ball.id]){
        trejactoryCacheRef.current[ball.id] = Math.random() * 360;
      }
      const angle = trejactoryCacheRef.current[ball.id];

      const distance =
        preset.distance +
        (Math.random() - 0.5) * 30;

      return {
        id: `${ball.id || index}`,
        path: buildTrejactoryPath(angle, distance),
        color: preset.color
      };
    });
}, [recentBalls]);

// Pitch view
const PITCH = {
  centerX: 300,
  
  bowlerY: 30,
  batterY: 270,

  pitchMinY: 120,
  pitchMaxY: 200,

  wideLeft: 260,
  wideRight: 340,
};

const buildPitchPath = ({ swing, pitchY, endX }) => {
  const startX = PITCH.centerX;
  const startY = PITCH.bowlerY;

  const bounceX = PITCH.centerX + swing * 20;
  const bounceY = pitchY;

  const endY = PITCH.batterY;

  return `
    M ${startX} ${startY}
    Q ${startX} ${(startY + bounceY) / 2},
      ${bounceX} ${bounceY}
    Q ${bounceX} ${(bounceY + endY) / 2},
      ${endX} ${endY}
  `;
};

  // Enhanced API data states
  const [fieldingPositions, setFieldingPositions] = useState([]);
  
  const fieldingStats = React.useMemo(() => {
    if(!Array.isArray(fieldingTeamPositions)){
      return{
        innerFielders: 0,
        outerFielders: 0,
        totalFielders: 0,
        positionChanges: 0,
        avgChangeRate: '0.0/over',
        currentScenario: 'POWERPLAY',
      };
    }
    let inner = 0;
    let outer = 0;

    fieldingTeamPositions.forEach(f => {
      if(INNER_CIRCLE.includes(f.positionName)) inner++;
      else if(OUTER_CIRCLE.includes(f.positionName)) outer++;});

      const over = matchData?.currentOver || 1;

      const totalOvers = Math.max(over, 1);

      const avgChangeRate = (fieldingMovements.length / totalOvers).toFixed(2);
      const avgChangesPerOver = (fieldingMovements.length / totalOvers).toFixed(1);

      return {
        innerFielders: inner,
        outerFielders: outer,
        totalFielders: fieldingTeamPositions.length,
        avgChangeRate,
        avgChangesPerOver,
        currentScenario: over <= 6 ? 'POWERPLAY' : over <= 15 ? 'MIDDLE OVERS' : 'DEATH OVERS',
      };
    }, [fieldingTeamPositions, fieldingMovements, matchData?.currentOver]);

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

  /////////////////
  const [currentFieldingPositions, setCurrentFieldingPositions] = useState([]);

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
    { name: 'Slip', type: 'catching', scenario: 'powerplay', risk: 'high', impact: 'high', description: 'Catches edges from batsman' },
    { name: 'Gully', type: 'catching', scenario: 'powerplay', risk: 'medium', impact: 'high', description: 'Between slips and point' },
    { name: 'Point', type: 'saving', scenario: 'powerplay', risk: 'low', impact: 'medium', description: 'Saves cover drive' },
    { name: 'Cover', type: 'saving', scenario: 'middleOvers', risk: 'low', impact: 'medium', description: 'Off-side fielding' },
    { name: 'Mid-off', type: 'saving', scenario: 'middleOvers', risk: 'low', impact: 'medium', description: 'Straight fielding off-side' },
    { name: 'Mid-on', type: 'saving', scenario: 'middleOvers', risk: 'low', impact: 'medium', description: 'Straight fielding on-side' },
    { name: 'Mid-wicket', type: 'saving', scenario:'middleOvers' , risk:'low' , impact:'medium' , description:'On-side saving singles'},
    { name:'Square Leg' , type:'saving' , scenario:'middleOvers' , risk:'low' , impact:'medium' , description:'Leg-side fielding'},
    { name:'Fine Leg' , type:'saving' , scenario:'middleOvers' , risk:'low' , impact:'low' , description:'Behind square leg side'},
    { name: 'Third Man', type: 'saving', scenario: 'deathOvers', risk: 'low', impact: 'low', description: 'Behind off-side' },
    { name: 'Long Off', type: 'boundary', scenario: 'deathOvers', risk: 'low', impact: 'high', description: 'Deep off-side boundary' },
    { name: 'Long On', type: 'boundary', scenario:'deathOvers', risk: 'low', impact: 'high', description: 'Deep on-side boundary' },
    { name: 'Deep Square', type: 'boundary',scenario:'deathOvers', risk: 'low', impact: 'high', description: 'Deep leg-side boundary' },
    { name: 'Deep Cover', type: 'boundary',scenario:'deathOvers', risk: 'low', impact: 'high', description: 'Deep off-side boundary' },
    { name: 'Sweeper', type: 'boundary',scenario:'deathOvers', risk: 'low', impact: 'medium', description: 'Covering large boundary area' }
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

  //////////////////
  useEffect(() => {
    if(players?.length){
      setCurrentFieldingPositions(
        players.map(p => ({
          playerId: p.id,
          playerName: `${p.firstName} ${p.lastName}`,
          positionName: p.fieldingPosition
        }))
      );
    }
  }, [players]);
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
  if (!matchData?.id) return;

  try {
    setLoading(true);
    setError(null);

    const [positions, movements, stats] = await Promise.all([
      fieldPositionAPI.getFieldPositions(matchData.id),
      fieldPositionAPI.getFieldMovements(matchData.id, 100),
      fieldPositionAPI.getFieldingStats(matchData.id),
    ]);

    setFieldingPositions(positions || []);
    setFieldingStats(stats || {
      innerFielders: 0,
      outerFielders: 0,
      totalFielders: 0,
      positionChanges: 0,
      currentScenario: "POWERPLAY",
    });

    if (fieldSettings.showLiveTracking) {
      setFieldingMovements(movements || []);
    }

  } catch (err) {
    setError(err);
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

  const handleApplyScenario = async (scenario) => {
  try {
    setLoading(true);

    const result = await fieldPositionAPI.applyFieldingScenario({
      matchId: matchData.id,
      fieldingScenario: scenario,
      overNumber: currentOver,
    });

    console.log("Scenario response:", result);

    setMatchScenario(result.scenario);          
    setFieldingPositions(result.positions || []); 
    setSuccess(`Applied ${result.scenario} successfully`);
    loadFieldingData();
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

const handlePositionUpdate = (item, newPosition) => {
  const playerId = item.player.id;
  const oldPosition = item.position;

  setCurrentFieldingPositions(prev =>
    prev.map(p =>
      p.playerId === playerId
        ? { ...p, positionName: newPosition }
        : p
    )
  );

  if (oldPosition && oldPosition !== newPosition) {
    handlePositionChange({
      playerId,
      playerName: `${item.player.firstName} ${item.player.lastName}`,
      teamName: item.team,
      from: oldPosition,
      to: newPosition
    });
  }
};

  // New enhanced functions
  ////////////////////////
  // const [recommendations, setRecommendations] = useState([]);
  // useEffect(() => {
  //   cricketAPI.getFieldRecommendations(currentOver)
  //   .then(res => setRecommendations(res.data))
  //   .catch(err => console.error(err));
  // }, [currentOver]);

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


  const matchSituation = React.useMemo(() => {
    if(!matchData){
      return{
        currentOver:'-',
        scenario:'-',
        trackingMode: 'INACTIVE',
        matchStatus: 'INACTIVE',
        aiOptimization: 'OFF',
      };
    }
    const currentOver = `${matchData.currentOver || 0}.${matchData.currentBall || 0}`;
    let scenario = "MIDDLE OVERS";
    if(matchData.currentOver <= 6) scenario = "POWERPLAY (Overs 1-6)";
    else if(matchData.currentOver >= 15) scenario = "DEATH OVERS";
    return{
      currentOver,
      scenario,
      trackingMode: isMatchLive ? "LIVE TRACKING" : "DEMO MODE",
      matchStatus: isMatchLive ? "ACTIVE MATCH" : "INACTIVE MATCH",
      aiOptimization: fieldSettings?.optimizeFieldPositions ? "ON" : "OFF",
    };
  }, [matchData, isMatchLive, fieldSettings]);  

  // Enhanced Field Visualization with new features
  const FieldVisualization = ({
    fieldingPositions,
    fieldSettings,
    fieldingStats,
    isMatchLive,
    onPlayerClick
  }) => {

    if(!Array.isArray(fieldingPositions)){
      return(
        <Typography color="text.secondary">Waiting for field data...</Typography>
      );
    }

    const positionMap = React.useMemo(() => {
    const map = {};
    fieldingPositions.forEach(p => {
      if (p?.playerId && p?.positionName) {
        map[p.playerId] = normalizePositions(p.positionName);
      }
    });
    return map;
  }, [fieldingPositions]);

    const showLiveFielding = fieldSettings.showLiveTracking && fieldingPositions.length > 0;

const stableFieldingPositions = React.useMemo(() => {
  console.log("StableFieldingPositions recompute", fieldingPositions);
  if (!Array.isArray(fieldingPositions) || fieldingPositions.length === 0) {
    return [];
  }
  return fieldingPositions
    .filter(f => {
      if (!f?.playerId || !f?.positionName) return false;
      const key = normalizePositions(f.positionName);
      if(!POSITION_COORDS[key]) { console.warn('Missing coords key: ',f.positionName, key); }
      return Boolean(POSITION_COORDS[key]);
    })
    .sort((a, b) => a.playerId - b.playerId);
}, [fieldingPositions]);  

const preset = RUN_DIRECTION_PRESETS.offSide;

const angle =
  preset.baseAngle +
  randomBetween(-preset.spread / 2, preset.spread / 2);

const distance =
  preset.distance + randomBetween(-15, 15);

const path = buildTrejactoryPath(angle, distance); 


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

              {/* Ball Trejactory */}
              <svg
                viewBox="0 0 1000 500"
                width="100%"
                height="100%"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  pointerEvents: 'none'
                }}
              >
                {trejactories.map(traj => (
                  <path
                    key={traj.id}
                    d={traj.path}
                    stroke={traj.color}
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                ))}
              </svg>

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
              {currentFieldingPositions.map((fielder) => {
                const positionName = fielder.positionName;
                const key = normalizePositions(positionName);
                const coords = POSITION_COORDS[key];

                if (!coords) return null;

                const [x, y] = coords;

                return (
                  <Tooltip 
                    key={fielder.playerId}
                    title={fielder.playerName}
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
                      }}
                      onClick={() => handlePlayerClick(fielder)}
                    >
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,

                          background: 'radial-gradient(circle at top left, #ffffff, #cfd8dc)',
                          color: '#263238',

                          boxShadow: `
                            0 4px 10px rgba(0,0,0,0.35),
                            inset 0 1px 2px rgba(255,255,255,0.8)
                          `,

                          fontWeight: 700,
                          fontSize: '0.95rem',
                          textShadow: '0 1px 2px rgba(0,0,0,0.4)',

                          transition: 'transform 0.2s ease, box-shadow 0.2s ease',

                          '&:hover': {
                            transform: 'scale(1.15)',
                            boxShadow: `
                              0 6px 14px rgba(0,0,0,0.45),
                              0 0 8px rgba(255,255,255,0.8)
                            `,
                          },
                        }}
                      >
                        {fielder.playerName?.[0] || 'F'}
                      </Avatar>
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
  const FieldStats = ({
    fieldingStats,
    currentOver,
    matchScenario,
    isMatchLive,
    loading
  }) => {
    console.log("FieldStats render: ",fieldingStats);
    if(!fieldingStats){
      return <Typography>No fielding data available</Typography>;
    }
    return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Analytics />
              Fielding Statistics
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Inner Circle Fielders:{fieldingStats.innerFielders ?? "-"}</Typography>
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
                <Typography>Outer Circle Fielders:{fieldingStats.outerFielders ?? "-"}</Typography>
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
                <Typography>Total Fielders:{fieldingStats.totalFielders ?? "-"}</Typography>
                <Chip label={fieldingStats.totalFielders || 0} color="success" size="small" />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Position Changes:{fieldingStats.positionChanges ?? "-"}</Typography>
                <Chip label={`${fieldingStats.positionChanges || 0}/over`} color="info" size="small" />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography>Avg. Change Rate:</Typography>
                <Chip 
                  label={`${fieldingStats.avgChangeRate} / over`} 
                  size="small" 
                  variant="outlined" 
                />
                <Chip
                label={fieldingStats.avgChangesPerOver}
                size="small"
                color='info'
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
};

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
  const FieldingAnalysis = ({currentOver, matchScenario}) => {
    const [recommendations, setRecommendations] = React.useState([]);
    const [loading, setLoading] = React.useState(false);

    React.useEffect(() => {
      console.log("FieldingAnalysis currentOver:", currentOver);  
      if(currentOver === undefined || currentOver === null) return;
      setLoading(true);

      cricketAPI.getFieldRecommendations(currentOver)
      .then(res => {
        console.log("Backend response: ",res.data);
        setRecommendations(res.data || []);
      })
      .catch(err => {
        console.error("Fielding analysis error:", err);
        setRecommendations([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [currentOver]);

  const [fieldingStrategy, setFieldingStrategy] = React.useState({
      title: "",
      description: "",
      keyPositions: []
    });

    useEffect(() => { 
      if(currentOver === null || currentOver === undefined) return;
      if(currentOver < 1){
        setMatchScenario('powerplay');
      }
      else if(currentOver >=1){
        setMatchScenario('middleOvers');
      }
      else{
        setMatchScenario('deathOvers');
      }
    }, [currentOver]);  
  
    React.useEffect(() => {
  if (currentOver === null || currentOver === undefined) return;

  if (currentOver <= 6) {
    setFieldingStrategy({
      title: "Aggressive field setting",
      description: "Attack with slips and close fielders to take early wickets",
      keyPositions: ["Slip", "Gully"]
    });
  } 
  else if (currentOver <= 10) {
    setFieldingStrategy({
      title: "Balanced middle-overs setup",
      description: "Protect boundaries while building pressure",
      keyPositions: ["Cover", "Mid Wicket"]
    });
  } 
  else {
    setFieldingStrategy({
      title: "Death over defensive setup",
      description: "Save boundaries and restrict big hits",
      keyPositions: ["Long On", "Deep Mid Wicket", "Third Man"]
    });
  }
}, [currentOver]);

  useEffect(() => {
    console.log("Fielding analysis scenario: ",matchScenario);
  }, [matchScenario]);


    return (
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
                  .filter(pos => pos.scenario === matchScenario)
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

              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Recommended Changes
                </Typography>

                {recommendations.length === 0 ? (
                  <Typography color="text.secondary">
                    No suggestions at this time
                  </Typography>
                ) : (
                  recommendations.map((rec, i) => (
                    <Box
                      key={i}
                      sx={{
                        p: 1.5,
                        mb: 1,
                        borderRadius: 1,
                        bgcolor: 'rgba(0,0,0,0.04)'
                      }}
                    >
                      <Typography fontWeight="bold">
                        {rec.playerName}
                      </Typography>
                      <Typography variant="body2">
                        {rec.fromPosition} → {rec.toPosition}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {rec.reason}
                      </Typography>
                    </Box>
                  ))
                )}
              </Box>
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
};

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
  setFieldingOverrides(prev => ({
    ...prev,
    [payload.playerId]: payload.to
  }));

  onPositionUpdate(payload);
};

 const changePositionData = React.useMemo(() => {
  if (!players || players.length === 0) {
    return { currentPositions: [] };
  }

  return {
    currentPositions: players.map(p => ({
      player: {
        id: p.id,
        firstName: p.firstName,
        lastName: p.lastName
      },
      team: p.team || null,
      position: p.fieldingPosition || null
    }))
  };
}, [players]);

const ballsToDisplay = useMemo(() => {
  return recentBalls.map((ball, idx) => {
    const baseAngle = 270; // straight down pitch
    const angleVariance = (Math.random() - 0.5) * 30;

    return {
      ...ball,
      trajectory: {
        color:
          ball.runs === 6 ? "#e53935" :
          ball.runs === 4 ? "#fb8c00" :
          ball.runs === 0 ? "#90a4ae" :
          "#43a047"
      }
    };
  });
}, [recentBalls]);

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
              <InputLabel id="field-scenario-label" shrink={Boolean(matchScenario)}>Field Scenario</InputLabel>
              <Select
                labelId="field-scenario-label"
                id="field-scenario"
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
                label={`Over: ${Number(currentOver || 0).toFixed(1)}`} 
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

              <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
              <Button
                size="small"
                variant={fieldView === "FIELD" ? "contained" : "outlined"}
                onClick={() => setFieldView("FIELD")}
              >
                Field View
              </Button>

              <Button
                size="small"
                variant={fieldView === "PITCH" ? "contained" : "outlined"}
                onClick={() => setFieldView("PITCH")}
              >
                Pitch Trajectory
              </Button>
            </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab icon={<LocationOn />} label="Field Visualization" />
          <Tab icon={<Analytics />} label="Field Statistics" />
          <Tab icon={<TrackChanges />} label="Change Position" />
          <Tab icon={<Timeline />} label="Position History" />
          <Tab icon={<Settings />} label="Field Analysis" />
          
        </Tabs>
      </Paper>

      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>

          {/* View switch buttons */}
          <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
            <Button
              size="small"
              variant={fieldView === "FIELD" ? "contained" : "outlined"}
              onClick={() => setFieldView("FIELD")}
            >
              Field View
            </Button>

            <Button
              size="small"
              variant={fieldView === "PITCH" ? "contained" : "outlined"}
              onClick={() => setFieldView("PITCH")}
            >
              Pitch Trajectory
            </Button>
          </Box>

          {/* FIELD VIEW (unchanged, all handlers intact) */}
          {fieldView === "FIELD" && (
            <FieldVisualization
              positions={allPositions}
              fieldingPositions={currentFieldingPositions}
              fieldSettings={fieldSettings}
              fieldingStats={fieldingStats}
              isMatchLive={isMatchLive}
              fieldingMovements={fieldingMovements}
              onPlayerClick={handlePlayerClick}
            />
          )}

          {/* PITCH VIEW */}
          {fieldView === "PITCH" && (
            <Box sx={{ mt: 2 }}>
              <svg width="600" height="300" viewBox="0 0 600 300">

              {/* Background */}
              <rect x="0" y="0" width="600" height="300" fill="#d8d1c4" />

              {/* Pitch strip */}
              <rect x="250" y="20" width="100" height="260" fill="#bfa77a" />

              {/* Stumps */}
              {[295, 305, 315].map(x => (
                <rect key={`bat-${x}`} x={x} y={20} width="5" height="15" fill="#fff" />
              ))}

              {[295, 305, 315].map(x => (
                <rect key={`bowl-${x}`} x={x} y={265} width="5" height="15" fill="#fff" />
              ))}

              {/* 🚨 TRAJECTORIES MUST BE LAST */}
              {ballsToDisplay.map((ball) => {
                if (!pitchCacheRef.current[ball.id]) {
                  pitchCacheRef.current[ball.id] = {
                    swing: (Math.random() - 0.5) * 1.5,

                    pitchY:
                      PITCH.pitchMinY +
                      Math.random() * (PITCH.pitchMaxY - PITCH.pitchMinY),

                    endX:
                      PITCH.wideLeft +
                      Math.random() * (PITCH.wideRight - PITCH.wideLeft),
                  };
                }

                const trajectory = pitchCacheRef.current[ball.id];

                return (
                  <g key={ball.id}>
                    <path
                      d={buildPitchPath(trajectory)}
                      stroke={ball.trajectory?.color || "#4a90e2"}
                      strokeWidth="4"
                      fill="none"
                      opacity="0.85"
                      strokeLinecap="round"
                    />

                    {/* Pitch marker */}
                    <circle
                      cx={PITCH.centerX + trajectory.swing * 20}
                      cy={trajectory.pitchY}
                      r="4"
                      fill={ball.trajectory?.color || "#4a90e2"}
                    />
                  </g>
                );
              })}

            </svg>
            </Box>
          )}

</Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FieldStats
            fieldingStats={fieldingStats}
            currentOver={currentOver}
            matchScenario={matchScenario}
            //fieldSettings={fieldSettings}
            //autoPositionMode={autoPositionMode}
            isLive={isLive}
            isMatchLive={isMatchLive}
            loading={loading}
             />
          </Grid>
        </Grid>
      )}
      
      {activeTab === 2 && (
        <Grid container spacing ={3}>
          <Grid item xs={12}>
            <ChangePositions 
            fieldingData={changePositionData}
            fieldingTeamKey={fieldingTeamKey}
            currentInnings={currentInnings}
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
            <FieldingAnalysis
            currentOver={currentOver}
            matchScenario={matchScenario}
            />
          </Grid>
        </Grid>
      )}

      <PlayerStatsDialog />
    </Box>
  );
};

export default FieldPositions;