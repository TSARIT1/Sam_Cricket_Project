import {useMatch} from "./MatchContext";


import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  LinearProgress,
  IconButton,
  Tooltip,
  Avatar,
  Switch,
  FormControlLabel,
  Stepper,
  Step,
  StepLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Autocomplete,
  RadioGroup,
  Radio,
  FormLabel,
  Alert,
  CircularProgress,
  Snackbar,
  Fade,
  Zoom,
  Slide,
  Grow,
  Badge,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  CardHeader,
  CardActions,
  Collapse,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Fab,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  Stop,
  Refresh,
  Add,
  Delete,
  Edit,
  Download,
  SportsCricket,
  People,
  EmojiEvents,
  Timeline,
  BarChart,
  Close,
  Save,
  ExpandMore,
  Flag,
  Public,
  LocationOn,
  Group,
  Wifi,
  WifiOff,
  CloudOff,
  Notifications,
  Settings,
  Share,
  QrCode,
  Analytics,
  Sports,
  Score,
  Event,
  Schedule,
  Timer,
  TrendingUp,
  TrendingDown,
  Equalizer,
  PieChart,
  Dashboard,
  ViewInAr,
  Animation,
  Gesture,
  TouchApp,
  SportsHandball,
  SportsBaseball,
  SportsVolleyball,
  SportsTennis,
  SportsSoccer,
  SportsBasketball,
  SportsHockey,
  SportsKabaddi,
  ThreeDRotation,
  ViewInAr as View3D,
  CameraAlt,
  ZoomIn,
  ZoomOut,
  RotateLeft,
  RotateRight,
  Panorama,
  Games,
  Stadium,
  GraphicEq,
  Hearing,
  VolumeUp,
  VolumeOff,
} from '@mui/icons-material';

// Enhanced 3D Cricket Field Component
const CricketField3D = React.memo(({ 
  fieldingData, 
  currentBall, 
  isMatchLive, 
  onFieldingUpdate,
  cameraAngle = 'default',
  zoomLevel = 1 
}) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    const drawField = () => {
      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Draw grass
      ctx.fillStyle = '#2E7D32';
      ctx.fillRect(0, 0, width, height);

      // Draw pitch
      ctx.fillStyle = '#D7CCC8';
      ctx.fillRect(centerX - 50, centerY - 300, 100, 600);

      // Draw creases
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      
      // Batting crease
      ctx.beginPath();
      ctx.rect(centerX - 50, centerY - 300, 100, 4);
      ctx.stroke();

      // Bowling crease
      ctx.beginPath();
      ctx.rect(centerX - 50, centerY + 296, 100, 4);
      ctx.stroke();

      // Draw popping crease
      ctx.beginPath();
      ctx.rect(centerX - 70, centerY - 300, 140, 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(centerX - 70, centerY + 296, 140, 4);
      ctx.stroke();

      // Draw circles for fielding positions
      const positions = {
        'Slip': { x: centerX - 150, y: centerY - 100 },
        'Gully': { x: centerX - 180, y: centerY - 50 },
        'Point': { x: centerX - 200, y: centerY },
        'Cover': { x: centerX - 150, y: centerY + 50 },
        'Mid-off': { x: centerX - 80, y: centerY + 100 },
        'Mid-on': { x: centerX + 80, y: centerY + 100 },
        'Mid-wicket': { x: centerX + 150, y: centerY + 50 },
        'Square Leg': { x: centerX + 200, y: centerY },
        'Fine Leg': { x: centerX + 150, y: centerY - 100 },
        'Third Man': { x: centerX - 120, y: centerY - 180 },
        'Long Off': { x: centerX - 100, y: centerY + 200 },
        'Long On': { x: centerX + 100, y: centerY + 200 },
        'Deep Square Leg': { x: centerX + 180, y: centerY + 150 },
        'Deep Cover': { x: centerX - 180, y: centerY + 150 },
      };

      // Draw fielding positions
      Object.entries(positions).forEach(([position, coords]) => {
        ctx.fillStyle = '#1976D2';
        ctx.beginPath();
        ctx.arc(coords.x, coords.y, 15, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(position, coords.x, coords.y + 25);
      });

      // Draw players at their positions
      Object.values(fieldingData.currentPositions || {}).forEach(player => {
        const pos = positions[player.position];
        if (pos) {
          // Player circle
          ctx.fillStyle = player.team === 'teamA' ? '#FF5722' : '#2196F3';
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 12, 0, 2 * Math.PI);
          ctx.fill();

          // Player number
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(
            player.player.jerseyNumber || '?', 
            pos.x, 
            pos.y + 4
          );
        }
      });

      // Draw ball trajectory if available
      if (currentBall && currentBall.trajectory) {
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        currentBall.trajectory.forEach((point, index) => {
          if (index === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.lineTo(point.x, point.y);
          }
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }
    };

    drawField();
    animationRef.current = requestAnimationFrame(drawField);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [fieldingData, currentBall, cameraAngle, zoomLevel]);

  const handleCanvasClick = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Simple hit detection for fielding positions
    const positions = {
      'Slip': { x: canvas.width / 2 - 150, y: canvas.height / 2 - 100 },
      'Point': { x: canvas.width / 2 - 200, y: canvas.height / 2 },
      // Add other positions...
    };

    Object.entries(positions).forEach(([position, coords]) => {
      const distance = Math.sqrt((x - coords.x) ** 2 + (y - coords.y) ** 2);
      if (distance < 15) {
        setSelectedPlayer(position);
        if (onFieldingUpdate) {
          onFieldingUpdate({ position, action: 'selected' });
        }
      }
    });
  };

  return (
    <Box sx={{ position: 'relative', bgcolor: '#1B5E20', p: 2, borderRadius: 2 }}>
      <Typography variant="h6" color="white" gutterBottom>
        3D Cricket Field
      </Typography>
      <Box sx={{ position: 'relative', border: '2px solid #FFF', borderRadius: 1 }}>
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          style={{ 
            width: '100%', 
            height: 'auto',
            cursor: 'pointer',
            borderRadius: '4px'
          }}
          onClick={handleCanvasClick}
        />
        {selectedPlayer && (
          <Box
            sx={{
              position: 'absolute',
              top: 10,
              left: 10,
              bgcolor: 'rgba(0,0,0,0.8)',
              color: 'white',
              p: 1,
              borderRadius: 1,
            }}
          >
            Selected: {selectedPlayer}
          </Box>
        )}
      </Box>
      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
        <Button size="small" startIcon={<ZoomIn />}>Zoom In</Button>
        <Button size="small" startIcon={<ZoomOut />}>Zoom Out</Button>
        <Button size="small" startIcon={<RotateLeft />}>Rotate Left</Button>
        <Button size="small" startIcon={<RotateRight />}>Rotate Right</Button>
        <Button size="small" startIcon={<CameraAlt />}>Change View</Button>
      </Box>
    </Box>
  );
});

// Enhanced Field Positions Component with 3D
const FieldPositions = ({ matchData, liveFieldingData, isMatchLive, onFieldingUpdate }) => {
  const [viewMode, setViewMode] = useState('3d'); // '2d' or '3d'
  const [cameraAngle, setCameraAngle] = useState('default');
  const [zoomLevel, setZoomLevel] = useState(1);

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5">
            Field Positions {isMatchLive && <Chip label="LIVE" color="error" size="small" />}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant={viewMode === '2d' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('2d')}
              startIcon={<Dashboard />}
            >
              2D View
            </Button>
            <Button
              variant={viewMode === '3d' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('3d')}
              startIcon={<View3D />}
            >
              3D View
            </Button>
          </Box>
        </Box>

        {viewMode === '3d' ? (
          <CricketField3D
            fieldingData={liveFieldingData}
            currentBall={matchData.currentBall}
            isMatchLive={isMatchLive}
            onFieldingUpdate={onFieldingUpdate}
            cameraAngle={cameraAngle}
            zoomLevel={zoomLevel}
          />
        ) : (
          <Box sx={{ 
            position: 'relative', 
            bgcolor: '#4CAF50', 
            height: 400, 
            borderRadius: 2,
            overflow: 'hidden'
          }}>
            {/* 2D Field View */}
            <Box sx={{ 
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 200,
              height: 400,
              bgcolor: '#8BC34A',
              border: '2px solid #FFF'
            }}>
              {/* Pitch */}
              <Box sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 10,
                height: 200,
                bgcolor: '#D7CCC8'
              }} />
              
              {/* Fielding positions dots */}
              {Object.values(liveFieldingData.currentPositions || {}).map((player, index) => (
                <Box
                  key={index}
                  sx={{
                    position: 'absolute',
                    top: `${Math.random() * 80 + 10}%`,
                    left: `${Math.random() * 80 + 10}%`,
                    width: 20,
                    height: 20,
                    bgcolor: player.team === 'teamA' ? '#FF5722' : '#2196F3',
                    borderRadius: '50%',
                    border: '2px solid white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    color: 'white',
                    fontWeight: 'bold'
                  }}
                >
                  {player.player.jerseyNumber}
                </Box>
              ))}
            </Box>
          </Box>
        )}

        <Box sx={{ mt: 2 }}>
          <Typography variant="h6" gutterBottom>Fielding Strategy</Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {['Attacking', 'Defensive', 'Standard', 'Powerplay', 'Death Overs'].map(strategy => (
              <Chip 
                key={strategy} 
                label={strategy} 
                variant={liveFieldingData.fieldingStrategies?.teamA === strategy ? 'filled' : 'outlined'}
                color="primary"
              />
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

// Enhanced Ball Trajectory Visualization
const BallTrajectoryVisualizer = ({ ballData, isVisible }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isVisible || !ballData) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (ballData.trajectory) {
      // Draw trajectory
      ctx.strokeStyle = '#FF6B35';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ballData.trajectory.forEach((point, index) => {
        const x = (point.x / 100) * width;
        const y = (point.y / 100) * height;
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      // Draw start and end points
      if (ballData.trajectory.length > 0) {
        const start = ballData.trajectory[0];
        const end = ballData.trajectory[ballData.trajectory.length - 1];
        
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.arc((start.x / 100) * width, (start.y / 100) * height, 8, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = '#F44336';
        ctx.beginPath();
        ctx.arc((end.x / 100) * width, (end.y / 100) * height, 8, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

  }, [ballData, isVisible]);

  if (!isVisible) return null;

  return (
    <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>Ball Trajectory Analysis</Typography>
      <canvas
        ref={canvasRef}
        width={400}
        height={200}
        style={{ width: '100%', height: 'auto', border: '1px solid #ddd', borderRadius: 4 }}
      />
      {ballData && (
        <Box sx={{ mt: 1 }}>
          <Typography variant="body2">
            Speed: {ballData.speed || 'N/A'} km/h | Spin: {ballData.spin || 'N/A'} rpm
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// Player Animation Component
const PlayerAnimation = ({ player, action, position }) => {
  const [currentFrame, setCurrentFrame] = useState(0);
  
  const animations = {
    batting: ['🏏', '💥', '🚀'],
    bowling: ['🎯', '🌀', '⚡'],
    fielding: ['🤾', '✋', '⭐'],
    celebrating: ['🎉', '🔥', '🏆']
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFrame(prev => (prev + 1) % (animations[action]?.length || 1));
    }, 300);

    return () => clearInterval(interval);
  }, [action]);

  return (
    <Box
      sx={{
        position: 'absolute',
        left: position?.x || '50%',
        top: position?.y || '50%',
        transform: 'translate(-50%, -50%)',
        fontSize: '2rem',
        animation: 'bounce 0.5s infinite alternate'
      }}
    >
      {animations[action]?.[currentFrame] || '👤'}
    </Box>
  );
};

// Enhanced Sound Manager
class SoundManager {
  constructor() {
    this.sounds = new Map();
    this.enabled = true;
    this.volume = 0.5;
  }

  loadSound(name, url) {
    const audio = new Audio(url);
    this.sounds.set(name, audio);
  }

  play(name) {
    if (!this.enabled) return;
    
    const sound = this.sounds.get(name);
    if (sound) {
      sound.volume = this.volume;
      sound.currentTime = 0;
      sound.play().catch(console.warn);
    }
  }

  setVolume(level) {
    this.volume = Math.max(0, Math.min(1, level));
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}

// Enhanced API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/cricket';
const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT) || 15000;
const MAX_RETRIES = parseInt(process.env.REACT_APP_MAX_RETRIES) || 3;

// Enhanced API service
const cricketAPI = {
  cache: new Map(),
  CACHE_DURATION: 5 * 60 * 1000,

  fetchWithRetry: async (url, options = {}, retries = MAX_RETRIES, delay = 1000) => {
    const cacheKey = `${url}-${JSON.stringify(options)}`;
    const cached = cricketAPI.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < cricketAPI.CACHE_DURATION) {
      return cached.data;
    }

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...options.headers,
          },
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        cricketAPI.cache.set(cacheKey, { data, timestamp: Date.now() });
        return data;
      } catch (error) {
        if (attempt === retries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, attempt)));
      }
    }
  },

  // ... other API methods same as before ...
  getPlayers: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    return cricketAPI.fetchWithRetry(`${API_BASE_URL}/players?${params}`);
  },

  createPlayer: async (playerData) => {
    const result = await cricketAPI.fetchWithRetry(`${API_BASE_URL}/players`, {
      method: 'POST',
      body: JSON.stringify(playerData),
    });
    cricketAPI.clearCache('players');
    return result;
  },

  // ... include all other API methods from original code ...
};

// Mock data
const mockPlayers = [
  { id: 1, name: 'Virat Kohli', role: 'Batsman', country: 'India', team: 'Royal Challengers Bangalore', jerseyNumber: 18, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm medium' },
  { id: 2, name: 'Jasprit Bumrah', role: 'Bowler', country: 'India', team: 'Mumbai Indians', jerseyNumber: 93, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm fast' },
  // ... include other mock players
];

// Enhanced Video Game Style Cricket Simulation Component
const EnhancedCricketSimulation = ({enabled, onBack}) => {
  if(!enabled) return null;
  console.log("Enhanced Cricket Simulation Loaded");
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // Enhanced state management
  const {match, setMatch} = useState();


  const [isMatchStarted, setIsMatchStarted] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [wickets, setWickets] = React.useState(0);
  const [over, setOver] = React.useState(0);
  const [ball, setBall] = React.useState(0);

  const [matchStatus, setMatchStatus] = useState('stopped');
  const [currentOver, setCurrentOver] = useState(0);
  const [currentBall, setCurrentBall] = useState(0);
  const [matchTime, setMatchTime] = useState(0);
  const [selectedTeam, setSelectedTeam] = useState('teamA');
  const [activeTab, setActiveTab] = useState(0);
  const [availablePlayers, setAvailablePlayers] = useState(mockPlayers);
  const [teamPerformance, setTeamPerformance] = useState({});
  const [backendPlayers, setBackendPlayers] = useState([]);
  const [backendTeams, setBackendTeams] = useState([]);
  const [backendMatches, setBackendMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [checkingBackend, setCheckingBackend] = useState(true);
  const [connectionRetries, setConnectionRetries] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  
  
  // Enhanced video game features
  const [graphicsQuality, setGraphicsQuality] = useState('high');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [cameraViews, setCameraViews] = useState(['main', 'close', 'field', 'aerial']);
  const [currentCamera, setCurrentCamera] = useState('main');
  const [playerAnimations, setPlayerAnimations] = useState({});
  const [matchSpeed, setMatchSpeed] = useState(2000);
  const [showTrajectory, setShowTrajectory] = useState(true);

  // Sound manager
  const soundManagerRef = useRef(new SoundManager());

  // Enhanced match configuration
  const [matchConfig, setMatchConfig] = useState({
    matchType: 'T20',
    totalOvers: 20,
    matchLevel: 'international',
    venue: 'Wankhede Stadium, Mumbai',
    pitchCondition: 'good',
    weather: 'sunny',
    toss: { winner: null, decision: null },
    teams: {
      teamA: { 
        name: 'India', 
        country: 'India',
        state: '',
        players: [], 
        score: 0, 
        wickets: 0, 
        overs: 0,
        isInternational: true,
        captain: null,
        wicketKeeper: null,
        powerplayRuns: 0,
        powerplayWickets: 0
      },
      teamB: { 
        name: 'Australia', 
        country: 'Australia',
        state: '',
        players: [], 
        score: 0, 
        wickets: 0, 
        overs: 0,
        isInternational: true,
        captain: null,
        wicketKeeper: null,
        powerplayRuns: 0,
        powerplayWickets: 0
      },
    },
    currentInnings: 1,
    matchEvents: [],
    customTeamName: '',
    matchRules: {
      powerplayOvers: 6,
      superOver: false,
      drsAvailable: true,
      maxOversPerBowler: 4
    }
  });

  // Enhanced simulation states
  const [ballHistory, setBallHistory] = useState([]);
  const [matchStats, setMatchStats] = useState({
    runRate: 0,
    requiredRate: 0,
    projectedScore: 0,
    partnership: 0,
    lastWicket: 0,
    boundaries: { fours: 0, sixes: 0 },
    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
    dotBalls: 0,
    maidenOvers: 0
  });

  // Enhanced fielding data with 3D positions
  const [fieldingData, setFieldingData] = useState({
    teamA: [],
    teamB: [],
    currentPositions: {},
    fieldingStrategies: {
      teamA: 'standard',
      teamB: 'standard'
    },
    fieldDimensions: {
      boundary: 75,
      innerCircle: 30
    }
  });

  // Enhanced commentary with emotions
  const [commentary, setCommentary] = useState([]);

  // Simulation control
  const matchIntervalRef = useRef(null);

  // Enhanced sound effects initialization
  useEffect(() => {
    // Initialize sound manager with basic sounds
    const soundManager = soundManagerRef.current;
    soundManager.setVolume(0.7);
    
    // In a real app, you would load actual sound files
    console.log('Sound manager initialized');
    
    return () => {
      if (matchIntervalRef.current) {
        clearInterval(matchIntervalRef.current);
      }
    };
  }, []);

  // Enhanced ball simulation with trajectory data

  const simulateBall = () => {
    const outcomes = [
      { outcome: 0, weight: 30, description: 'Dot ball', trajectory: generateTrajectory('defensive') },
      { outcome: 1, weight: 25, description: 'Single', trajectory: generateTrajectory('single') },
      { outcome: 2, weight: 15, description: 'Double', trajectory: generateTrajectory('double') },
      { outcome: 4, weight: 12, description: 'Boundary FOUR', trajectory: generateTrajectory('boundary') },
      { outcome: 6, weight: 6, description: 'Boundary SIX', trajectory: generateTrajectory('six') },
      { outcome: 'W', weight: 4, description: 'Wicket', trajectory: generateTrajectory('wicket') },
      { outcome: 'WD', weight: 1.5, description: 'Wide', trajectory: generateTrajectory('wide') },
      { outcome: 'NB', weight: 1, description: 'No ball', trajectory: generateTrajectory('no_ball') },
    ];

    const totalWeight = outcomes.reduce((sum, out) => sum + out.weight, 0);
    let random = Math.random() * totalWeight;
    
    let selectedOutcome;
    for (const outcome of outcomes) {
      random -= outcome.weight;
      if (random <= 0) {
        selectedOutcome = outcome;
        break;
      }
    }

    const currentBatsman = getRandomPlayer(selectedTeam, 'Batsman');
    const currentBowler = getRandomPlayer(selectedTeam === 'teamA' ? 'teamB' : 'teamA', 'Bowler');

    const ballData = {
      over: currentOver,
      ball: currentBall + 1,
      outcome: selectedOutcome.outcome,
      description: selectedOutcome.description,
      batsman: currentBatsman,
      bowler: currentBowler,
      trajectory: selectedOutcome.trajectory,
      speed: Math.random() * 140 + 120, // km/h
      spin: Math.random() * 3000, // rpm
      timestamp: new Date().toLocaleTimeString(),
      isPowerplay: currentOver < matchConfig.matchRules.powerplayOvers,
      runs: typeof selectedOutcome.outcome === 'number' ? selectedOutcome.outcome : 0,
    };

    // Update ball history
    setBallHistory(prev => [ballData, ...prev.slice(0, 99)]);
    
    // Add enhanced commentary
    addEnhancedCommentary(ballData);
    
    // Update match data
    //updateMatchData(ballData);
    
    // Play sound effects
    playBallSound(ballData.outcome);
    
    // Update player animations
    updatePlayerAnimations(ballData);

    // Update over progress
    if (!['WD', 'NB'].includes(ballData.outcome)) {
      if (currentBall === 5) {
        setCurrentOver(prev => prev + 1);
        setCurrentBall(0);
      } else {
        setCurrentBall(prev => prev + 1);
      }
    }

    updateMatchStats();
  };

  // Generate realistic ball trajectories
  const generateTrajectory = (type) => {
    const trajectory = [];
    const steps = 10;
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      let x, y;
      
      switch (type) {
        case 'six':
          x = 50 + Math.sin(t * Math.PI) * 40;
          y = 100 - t * 80;
          break;
        case 'boundary':
          x = 30 + Math.sin(t * Math.PI * 0.8) * 35;
          y = 100 - t * 60;
          break;
        case 'wicket':
          x = 50 + (Math.random() - 0.5) * 10;
          y = 100 - t * 40;
          break;
        default:
          x = 50 + (Math.random() - 0.5) * 20;
          y = 100 - t * 30;
      }
      
      trajectory.push({ x, y });
    }
    
    return trajectory;
  };

  // Enhanced commentary with emotions and context
  const addEnhancedCommentary = (ballData) => {
    const commentaryTemplates = {
      0: [
        "Excellent line and length from {bowler}!",
        "Solid defense from {batsman}.",
        "Beaten! That was close to the edge.",
        "Dot ball. Pressure building..."
      ],
      1: [
        "Comfortable single taken.",
        "Pushed into the gap for one.",
        "Quick running between the wickets!"
      ],
      4: [
        "FOUR! What a beautiful shot from {batsman}!",
        "Cracking boundary! That raced to the fence.",
        "Elegantly driven through the covers for four!"
      ],
      6: [
        "SIX! Massive hit from {batsman}!",
        "That's gone miles into the crowd!",
        "What a shot! Straight as an arrow for six!"
      ],
      'W': [
        "OUT! {bowler} strikes!",
        "That's a wicket! Brilliant bowling!",
        "Caught! Wonderful catch in the field!",
        "Bowled 'em! That's crashed into the stumps!"
      ]
    };

    const templates = commentaryTemplates[ballData.outcome] || ["Interesting delivery..."];
    const selectedTemplate = templates[Math.floor(Math.random() * templates.length)];
    
    const comment = selectedTemplate
      .replace('{batsman}', ballData.batsman?.name || 'the batsman')
      .replace('{bowler}', ballData.bowler?.name || 'the bowler');

    const commentaryEntry = {
      ball: `${ballData.over}.${ballData.ball}`,
      comment,
      batsman: ballData.batsman?.name,
      bowler: ballData.bowler?.name,
      runs: ballData.runs,
      timestamp: ballData.timestamp,
      emotion: getCommentaryEmotion(ballData.outcome),
      intensity: getCommentaryIntensity(ballData.outcome)
    };

    setCommentary(prev => [commentaryEntry, ...prev.slice(0, 49)]);
  };

  const getCommentaryEmotion = (outcome) => {
    const emotions = {
      0: 'neutral',
      1: 'positive',
      4: 'excited',
      6: 'ecstatic',
      'W': 'dramatic'
    };
    return emotions[outcome] || 'neutral';
  };

  const getCommentaryIntensity = (outcome) => {
    const intensities = {
      0: 1,
      1: 2,
      4: 4,
      6: 5,
      'W': 5
    };
    return intensities[outcome] || 1;
  };

  // Enhanced sound effects
  const playBallSound = (outcome) => {
    if (!soundEnabled) return;

    const soundManager = soundManagerRef.current;
    const sounds = {
      4: 'boundary',
      6: 'six',
      'W': 'wicket',
      'default': 'ball'
    };

    soundManager.play(sounds[outcome] || sounds.default);
  };

  // Player animation management
  const updatePlayerAnimations = (ballData) => {
    const newAnimations = {};
    
    // Batsman animation
    if (typeof ballData.outcome === 'number' && ballData.outcome > 0) {
      newAnimations[ballData.batsman?.id] = {
        action: 'batting',
        position: { x: 50, y: 30 },
        duration: 1000
      };
    }
    
    // Bowler animation
    newAnimations[ballData.bowler?.id] = {
      action: 'bowling',
      position: { x: 50, y: 70 },
      duration: 800
    };

    // Fielder animation for boundaries
    if (ballData.outcome === 4 || ballData.outcome === 6) {
      const fielders = Object.values(fieldingData.currentPositions || {});
      if (fielders.length > 0) {
        const randomFielder = fielders[Math.floor(Math.random() * fielders.length)];
        newAnimations[randomFielder.player.id] = {
          action: 'fielding',
          position: { x: Math.random() * 100, y: Math.random() * 100 },
          duration: 1200
        };
      }
    }

    setPlayerAnimations(newAnimations);

    // Clear animations after duration
    setTimeout(() => {
      setPlayerAnimations({});
    }, 1500);
  };

  // Match control functions
  const startMatch = () => {
    if (matchConfig.teams.teamA.players.length < 2 || matchConfig.teams.teamB.players.length < 2) {
      showSnackbar('Please add at least 2 players to each team before starting', 'error');
      return;
    }

    setMatchStatus('running');
    matchIntervalRef.current = setInterval(() => {
      setMatchTime(prev => prev + 1);
      simulateBall();
    }, matchSpeed);

    showSnackbar('Match started! Follow the action live.', 'success');
  };

  const pauseMatch = () => {
    setMatchStatus('paused');
    if (matchIntervalRef.current) {
      clearInterval(matchIntervalRef.current);
    }
    showSnackbar('Match paused', 'info');
  };

  const stopMatch = () => {
    setMatchStatus('stopped');
    if (matchIntervalRef.current) {
      clearInterval(matchIntervalRef.current);
    }
    showSnackbar('Match stopped', 'warning');
  };

  // Utility functions
  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const getRandomPlayer = (team, role) => {
    const players = matchConfig.teams[team].players.filter(p => 
      p.role.toLowerCase().includes(role.toLowerCase())
    );
    return players.length > 0 ? players[Math.floor(Math.random() * players.length)] : { name: 'Player X', id: 'default' };
  };

  const updateMatchData = (ballData) => {
    // Implementation same as before
    const outcome = ballData.outcome;
    setMatchConfig(prev => {
      const newTeams = { ...prev.teams };
      const currentTeam = newTeams[selectedTeam];

      if (outcome === 'W') {
        currentTeam.wickets += 1;
      } else if (['WD', 'NB'].includes(outcome)) {
        currentTeam.score += 1;
      } else if (typeof outcome === 'number') {
        currentTeam.score += outcome;
      }

      return { ...prev, teams: newTeams };
    });
  };

  const updateMatchStats = () => {
    // Implementation same as before
    const currentTeam = matchConfig.teams[selectedTeam];
    const ballsBowled = currentOver * 6 + currentBall;
    const runRate = ballsBowled > 0 ? (currentTeam.score / ballsBowled) * 6 : 0;
    
    setMatchStats(prev => ({
      ...prev,
      runRate: parseFloat(runRate.toFixed(2)),
      projectedScore: Math.round(runRate * matchConfig.totalOvers)
    }));
  };

  // Enhanced UI Components
  const VideoGameControls = () => (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>Game Controls</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Graphics Quality</InputLabel>
              <Select
                value={graphicsQuality}
                label="Graphics Quality"
                onChange={(e) => setGraphicsQuality(e.target.value)}
              >
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="ultra">Ultra</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControlLabel
              control={
                <Switch
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                />
              }
              label="Sound Effects"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControlLabel
              control={
                <Switch
                  checked={animationsEnabled}
                  onChange={(e) => setAnimationsEnabled(e.target.checked)}
                />
              }
              label="Animations"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Camera View</InputLabel>
              <Select
                value={currentCamera}
                label="Camera View"
                onChange={(e) => setCurrentCamera(e.target.value)}
              >
                {cameraViews.map(view => (
                  <MenuItem key={view} value={view}>
                    {view.charAt(0).toUpperCase() + view.slice(1)} View
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControlLabel
              control={
                <Switch
                  checked={showTrajectory}
                  onChange={(e) => setShowTrajectory(e.target.checked)}
                />
              }
              label="Show Trajectory"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Game Speed</InputLabel>
              <Select
                value={matchSpeed}
                label="Game Speed"
                onChange={(e) => setMatchSpeed(e.target.value)}
              >
                <MenuItem value={4000}>Slow</MenuItem>
                <MenuItem value={2000}>Normal</MenuItem>
                <MenuItem value={1000}>Fast</MenuItem>
                <MenuItem value={500}>Very Fast</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const EnhancedLiveView = () => (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5">
            Live Match View - {currentCamera.toUpperCase()} CAMERA
          </Typography>
          <Chip 
            label={`${graphicsQuality.toUpperCase()} GRAPHICS`} 
            color="secondary" 
            variant="outlined" 
          />
        </Box>

        <Box sx={{ position: 'relative', height: 400, bgcolor: '#1B5E20', borderRadius: 2, overflow: 'hidden' }}>
          {/* 3D Field Visualization */}
          <CricketField3D
            fieldingData={fieldingData}
            currentBall={ballHistory[0]}
            isMatchLive={matchStatus === 'running'}
            onFieldingUpdate={() => {}}
          />

          {/* Player Animations Overlay */}
          {animationsEnabled && Object.entries(playerAnimations).map(([playerId, animation]) => (
            <PlayerAnimation
              key={playerId}
              player={{ id: playerId }}
              action={animation.action}
              position={animation.position}
            />
          ))}

          {/* Score Overlay */}
          <Box sx={{
            position: 'absolute',
            top: 10,
            left: 10,
            bgcolor: 'rgba(0,0,0,0.8)',
            color: 'white',
            p: 2,
            borderRadius: 2,
            minWidth: 200
          }}>
            <Typography variant="h6" gutterBottom>
              {matchConfig.teams[selectedTeam].name}
            </Typography>
            <Typography variant="h4" color="primary">
              {match?.score?.run ?? 0}/{match?.score?.wickets ?? 0}
            </Typography>
            <Typography variant="body2">
              Overs: {match?.score?.overs ?? 0}.{match?.score?.balls ?? 0} | RR: {matchStats.runRate}
            </Typography>
          </Box>
        </Box>

        {/* Ball Trajectory Visualizer */}
        {showTrajectory && ballHistory[0] && (
          <BallTrajectoryVisualizer
            ballData={ballHistory[0]}
            isVisible={true}
          />
        )}
      </CardContent>
    </Card>
  );

  const MatchStatsOverview = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>Live Statistics</Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.main', color: 'white' }}>
              <Typography variant="h4">{matchStats.runRate}</Typography>
              <Typography variant="body2">Run Rate</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'secondary.main', color: 'white' }}>
              <Typography variant="h4">{matchStats.boundaries.fours + matchStats.boundaries.sixes}</Typography>
              <Typography variant="body2">Boundaries</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.main', color: 'white' }}>
              <Typography variant="h4">{matchStats.partnership}</Typography>
              <Typography variant="body2">Partnership</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'warning.main', color: 'white' }}>
              <Typography variant="h4">{matchStats.dotBalls}</Typography>
              <Typography variant="body2">Dot Balls</Typography>
            </Paper>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      position: 'relative'
    }}>
      {/* Enhanced Background Animation */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.2) 0%, transparent 50%)
          `,
          zIndex: 0,
          animation: 'pulse 15s ease-in-out infinite alternate'
        }}
      />

      <Box sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          onClick={onBack}
        >
          ← Back
        </Button>
      </Box>
      
      <Box sx={{ position: 'relative', zIndex: 1, p: isMobile ? 1 : 3 }}>
        {/* Header */}
        <Box sx={{ 
          textAlign: 'center', 
          mb: 4,
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          borderRadius: 4,
          p: 3,
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
            <Games sx={{ fontSize: 48, color: 'white' }} />
            <SportsCricket sx={{ fontSize: 48, color: 'white' }} />
          </Box>
          <Typography 
            variant="h3" 
            fontWeight="bold" 
            color="white"
            sx={{ 
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              mb: 1
            }}
          >
            CRICKET GAME SIMULATOR 3D
          </Typography>
          <Typography 
            variant="h6" 
            color="white"
            sx={{ 
              opacity: 0.9,
              textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
            }}
          >
            Next Generation Cricket Simulation with Real-time 3D Visualization
          </Typography>
        </Box>

        <Paper 
          elevation={24} 
          sx={{ 
            borderRadius: 4,
            overflow: 'hidden',
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(10px)'
          }}
        >
          {/* Video Game Controls */}
          <VideoGameControls />

          {/* Enhanced Live View */}
          <EnhancedLiveView />

          {/* Match Controls */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<PlayArrow />}
                  onClick={startMatch}
                  disabled={matchStatus === 'running'}
                  size="large"
                >
                  START MATCH
                </Button>
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<Pause />}
                  onClick={pauseMatch}
                  disabled={matchStatus !== 'running'}
                  size="large"
                >
                  PAUSE
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<Stop />}
                  onClick={stopMatch}
                  size="large"
                >
                  STOP
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Settings />}
                  onClick={() => setActiveTab(1)}
                  size="large"
                >
                  SETTINGS
                </Button>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center', mt: 2 }}>
                <Chip 
                  label={`STATUS: ${matchStatus.toUpperCase()}`} 
                  color={
                    matchStatus === 'running' ? 'success' : 
                    matchStatus === 'paused' ? 'warning' : 'default'
                  } 
                />
                <Chip label={`OVER: ${currentOver}.${currentBall}`} variant="outlined" />
                <Chip label={`SCORE: ${matchConfig.teams[selectedTeam].score}/${matchConfig.teams[selectedTeam].wickets}`} variant="outlined" />
                <Chip label={`RUN RATE: ${matchStats.runRate}`} variant="outlined" />
              </Box>
            </CardContent>
          </Card>

          {/* Stats Overview */}
          <MatchStatsOverview />

          {/* Tabs for additional features */}
          <Paper sx={{ width: '100%', mt: 2 }}>
            <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
              <Tab label="3D Field" />
              <Tab label="Commentary" />
              <Tab label="Statistics" />
              <Tab label="Player Cam" />
              <Tab label="Replay" />
            </Tabs>
          </Paper>

          {activeTab === 0 && (
            <FieldPositions
              matchData={{
                currentOver: currentOver,
                currentBall: ballHistory[0],
                isLive: matchStatus === 'running',
                totalOvers: matchConfig.totalOvers,
                matchType: matchConfig.matchType,
              }}
              liveFieldingData={fieldingData}
              isMatchLive={matchStatus === 'running'}
              onFieldingUpdate={(updates) => {
                setFieldingData(prev => ({ ...prev, ...updates }));
              }}
            />
          )}

          {activeTab === 1 && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Live Commentary</Typography>
                <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {commentary.map((comment, index) => (
                    <Box 
                      key={index} 
                      sx={{ 
                        mb: 1, 
                        p: 2, 
                        border: '1px solid', 
                        borderColor: 'divider', 
                        borderRadius: 2,
                        bgcolor: comment.emotion === 'ecstatic' ? '#FFF3E0' : 
                                comment.emotion === 'excited' ? '#E8F5E8' : 
                                comment.emotion === 'dramatic' ? '#FFEBEE' : 'transparent'
                      }}
                    >
                      <Typography variant="body1" fontWeight="bold">
                        {comment.ball} - {comment.batsman} vs {comment.bowler}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5, fontSize: '1.1rem' }}>
                        {comment.comment}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                        <Chip 
                          label={comment.emotion.toUpperCase()} 
                          size="small" 
                          color="primary" 
                          variant="outlined" 
                        />
                        <Typography variant="caption" color="text.secondary">
                          {comment.timestamp}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
        </Paper>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        >
          <Alert 
            severity={snackbar.severity} 
            variant="filled"
            sx={{ borderRadius: 3 }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>

      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.02); }
          100% { opacity: 1; transform: scale(1); }
        }
        
        @keyframes bounce {
          0% { transform: translate(-50%, -50%) scale(1); }
          100% { transform: translate(-50%, -60%) scale(1.1); }
        }
      `}</style>
    </Box>
  );
};

export default EnhancedCricketSimulation;