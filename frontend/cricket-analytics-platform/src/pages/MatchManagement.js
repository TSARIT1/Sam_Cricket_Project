import {useMatch} from "./MatchContext";
import EnhancedCricketSimulation from "./EnhancedCricketSimulation";


import { useParams } from 'react-router-dom';
import axios, { all } from "axios";
import { resolveFieldingStats } from './FieldPositions';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
} from '@mui/icons-material';
import FieldPositions from './FieldPositions';
import { cricketAPI } from '../services/api';
import { objectShallowCompare } from '@mui/x-data-grid/hooks/utils/useGridSelector';

// Enhanced mock data with more realistic players and teams
const mockPlayers = [
  { id: 1, name: 'Virat Kohli', role: 'Batsman', country: 'India', team: 'Royal Challengers Bangalore', jerseyNumber: 18, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm medium' },
  { id: 2, name: 'Jasprit Bumrah', role: 'Bowler', country: 'India', team: 'Mumbai Indians', jerseyNumber: 93, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm fast' },
  { id: 3, name: 'MS Dhoni', role: 'Wicketkeeper', country: 'India', team: 'Chennai Super Kings', jerseyNumber: 7, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm medium' },
  { id: 4, name: 'Rohit Sharma', role: 'Batsman', country: 'India', team: 'Mumbai Indians', jerseyNumber: 45, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm offbreak' },
  { id: 5, name: 'Hardik Pandya', role: 'All-rounder', country: 'India', team: 'Gujarat Titans', jerseyNumber: 33, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm fast-medium' },
  { id: 6, name: 'Ravindra Jadeja', role: 'All-rounder', country: 'India', team: 'Chennai Super Kings', jerseyNumber: 8, battingStyle: 'Left-handed', bowlingStyle: 'Left-arm orthodox' },
  { id: 7, name: 'KL Rahul', role: 'Batsman', country: 'India', team: 'Lucknow Super Giants', jerseyNumber: 1, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm medium' },
  { id: 8, name: 'Rishabh Pant', role: 'Wicketkeeper', country: 'India', team: 'Delhi Capitals', jerseyNumber: 17, battingStyle: 'Left-handed', bowlingStyle: 'Right-arm medium' },
  { id: 9, name: 'Mohammed Shami', role: 'Bowler', country: 'India', team: 'Gujarat Titans', jerseyNumber: 11, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm fast' },
  { id: 10, name: 'Yuzvendra Chahal', role: 'Bowler', country: 'India', team: 'Rajasthan Royals', jerseyNumber: 3, battingStyle: 'Right-handed', bowlingStyle: 'Right-arm legbreak' },
];

// Enhanced team configurations
const t20Teams = [
  'Chennai Super Kings',
  'Mumbai Indians', 
  'Royal Challengers Bangalore',
  'Kolkata Knight Riders',
  'Delhi Capitals',
  'Punjab Kings',
  'Rajasthan Royals',
  'Sunrisers Hyderabad',
  'Gujarat Titans',
  'Lucknow Super Giants',
  'Other'
];

const internationalTeams = [
  'India', 'Australia', 'England', 'New Zealand', 'South Africa', 
  'Pakistan', 'Sri Lanka', 'Bangladesh', 'West Indies', 'Afghanistan',
  'Ireland', 'Zimbabwe', 'Scotland', 'Netherlands', 'UAE'
];

const domesticTeams = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubli'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
  'Delhi': ['Delhi', 'North Delhi', 'South Delhi'],
  'Punjab': ['Chandigarh', 'Amritsar', 'Ludhiana'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara'],
  'Rajasthan': ['Jaipur', 'Udaipur', 'Jodhpur'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi'],
  'Andhra Pradesh': ['Hyderabad', 'Vishakhapatnam', 'Vijayawada'],
};

// Enhanced cricket venues
const popularVenues = [
  'Wankhede Stadium, Mumbai',
  'M. Chinnaswamy Stadium, Bangalore',
  'Eden Gardens, Kolkata',
  'Arun Jaitley Stadium, Delhi',
  'MA Chidambaram Stadium, Chennai',
  'Narendra Modi Stadium, Ahmedabad',
  'Rajiv Gandhi International Stadium, Hyderabad',
  'PCA Stadium, Mohali',
  'Sawai Mansingh Stadium, Jaipur',
  'DY Patil Stadium, Navi Mumbai',
  'Brabourne Stadium, Mumbai',
  'Green Park Stadium, Kanpur',
  'Barabati Stadium, Cuttack',
  'Holkar Stadium, Indore',
  'JSCA International Stadium, Ranchi'
];

const calculateScoreboard = (balls) => {
  if(!Array.isArray(balls)) balls = [];

  let runs = 0;
  let legalBalls = 0;
  let wickets = 0;

  balls.forEach(ball => {
    runs += (ball.runs || 0) + (ball.extraRuns || 0);

    if (ball.isWicket) wickets++;

    if (
      !ball.isExtra ||
      (ball.extraType !== "NO_BALL" && ball.extraType !== "WIDE")
    ) {
      legalBalls++;
    }
  });

  const overs = Math.floor(legalBalls / 6);
  const ballsInOver = legalBalls % 6;

  return {
    runs,
    wickets,
    legalBalls,
    overs,
    ballsInOver,
  };
};

const COMMENTARY_TEMPLATES = {
  0: ["Dot ball.", "Good length delivery.", "Defended solidly."],
  1: ["Comfortable single.", "Quick run taken."],
  2: ["Well run two.", "Placed into the gap for two."],
  3: ["Three runs! Excellent running."],
  4: ["FOUR! Cracking shot.", "Driven beautifully to the boundary."],
  6: ["SIX! Massive hit.", "That’s gone miles!"],
  W: ["OUT! What a wicket.", "Gone! Big breakthrough."],
  WD: ["Wide ball.", "Too wide from the bowler."],
  NB: ["No ball! Free hit coming up."],
};

const MatchManagement = () => {
  useEffect(() => {
    console.log("MatchManagement component mounted");
    return () => console.log("MatchManagement component unmounted");
  },[]);
  const {
  matchId,
  setMatchId,
  matchData,
  setMatchData,
  backendPlayers,
  setBackendPlayers,
  backendOnline,
  setBackendOnline,
  connectionRetries,
  setConnectionRetries,
  hasLoadedBackend,
  setHasLoadedBackend,
  loadBackendData,
  matchStatus, setMatchStatus,
  currentOver, setCurrentOver,
  currentBall, setCurrentBall,
  score, setScore,
  team1Players, setTeam1Players,
  team2Players, setTeam2Players,
  balls, setBalls,
  battingOrder, setBattingOrder,
  bowlingOrder, setBowlingOrder,
  manualBall, setManualBall,
  currentInnings, setCurrentInnings,
  viewInnings, setViewInnings
} = useMatch();

  const [match, setMatch] = useState(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  // Enhanced state management
  // const [matchStatus, setMatchStatus] = useState('stopped');
  // const [currentOver, setCurrentOver] = useState(0);
  // const [currentBall, setCurrentBall] = useState(0);

  const [innings1, setInnings1] = useState(null);
  const [innings2, setInnings2] = useState(null); 

  const [innings, setInnings] = useState({
    1: {
      teamKey: 'teamA',
      runs: 0,
      wickets: 0,
      balls: 0,
      boundaries: 0,
      completed: false
    },
    2: {
      teamKey: 'teamB',
      runs: 0,
      wickets: 0,
      balls: 0,
      boundaries: 0,
      completed: false
    }
  });
  //const [currentInnings, setCurrentInnings] = useState(1);
  

  const activeInnings = innings?.[viewInnings];
  

  const activeTeamKey = innings?.[currentInnings]?.teamKey ?? null;

  const [matchTime, setMatchTime] = useState(0);
  const [selectedTeam, setSelectedTeam] = useState('teamA');
  const [activeTab, setActiveTab] = useState(0);
  const [availablePlayers, setAvailablePlayers] = useState([]);
  const [teamPerformance, setTeamPerformance] = useState({});
  // const [backendPlayers, setBackendPlayers] = useState([]);          
  const [backendTeams, setBackendTeams] = useState([]);
  const [backendMatches, setBackendMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // const [backendOnline, setBackendOnline] = useState(false);
  const hasLoadedRef = useRef(false); 
  const [checkingBackend, setCheckingBackend] = useState(true);
  // const [connectionRetries, setConnectionRetries] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [tourMode, setTourMode] = useState(false);
  const [advancedMode, setAdvancedMode] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [matchSpeed, setMatchSpeed] = useState(2000); // milliseconds between balls
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  // const [team1Players, setTeam1Players] = useState([]);
  // const [team2Players, setTeam2Players] = useState([]);
  // const [batTeam, setBattingTeam] = useState('India');
  // const [fieldTeam, setFieldingTeam] = useState('Australia');
  const [battingTeamPlayers, setBattingTeamPlayers] = useState([]);
  const [bowlingTeamPlayers, setBowlingTeamPlayers] = useState([]);

  const [manualBatsman, setManualBatsman] = useState('');
  const [manualBowler, setManualBowler] = useState('');
  const [manualOutcome, setManualOutcome] = useState(0);

  const [matchMode, setMatchMode] = useState('MANUAL');

  // const [matchId, setMatchId] = useState(null);

  const [fieldingMovements, setFieldingMovements] = useState([]);

  // const [balls, setBalls] = useState([]);
  const [ballsLoading, setBallsLoading] = useState(false);

  const [inningsData, setInningsData] = useState({1:[], 2:[]});

  const [legalBalls, setLegalBalls] = useState(0);
  const [editingBallId, setEditingBallId] = useState(null);
  

  //Ball Trejactory
  const trejactoryCacheRef = useRef({});
   const pitchCacheRef = useRef({});

  // Enhanced match configuration with more options
  const [matchConfig, setMatchConfig] = useState({
    matchType: 'T20',
    totalOvers: 20,
    matchLevel: 'international',
    venue: popularVenues[0],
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

  // Commentary system
  function getRandomCommentary(outcome) {
  const options =
    COMMENTARY_TEMPLATES[outcome] || ["Interesting delivery."];
  return options[Math.floor(Math.random() * options.length)];
}

function buildCommentaryEntry(ballData) {
  return {
    ball: `${ballData.over}.${ballData.ball}`,
    batsman: ballData.batsman?.name ?? "Batsman",
    bowler: ballData.bowler?.name ?? "Bowler",
    text: getRandomCommentary(ballData.outcome),
    timestamp: ballData.timestamp ?? new Date().toLocaleTimeString(),
  };
}

  //////////
  const allPlayers = [...(matchConfig?.teams?.teamA?.players || []), ...(matchConfig?.teams?.teamB?.players || [])];

  // Enhanced player management
  const [playerDialog, setPlayerDialog] = useState({ open: false, team: '', player: null });
  const [newPlayer, setNewPlayer] = useState({ 
    name: '', 
    role: 'Batsman', 
    jersey: '',
    fieldingPosition: '',
    fromExisting: false,
    selectedPlayer: null,
    battingStyle: 'Right-handed',
    bowlingStyle: 'Right-arm medium',
    specialty: ''
  });

  // Enhanced match simulation states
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

  // Enhanced fielding positions state
  const [fieldData, setFieldData] = useState({ currentPosition: [] });

  const [fieldingData, setFieldingData] = useState({
    1: {
      teamKey: 'teamB',
      positions: []
    },
    2: {
      teamKey: 'teamA',
      positions: []
    },
  });

  // Enhanced batting and bowling lineups
  // const [battingOrder, setBattingOrder] = useState({
  //   teamA: [],
  //   teamB: []
  // });

  // const [bowlingOrder, setBowlingOrder] = useState({
  //   teamA: [],
  //   teamB: []
  // });

  // const [manualBall, setManualBall] = useState({
  //   batsman: '',
  //   bowler: '',
  //   outcome: 0,
  //   description: '',
  // });

  //////////////////
  const fieldingPositions = [
    'Slip', 'Gully', 'Point', 'Cover', 'Mid-off', 'Mid-on', 'Mid-wicket', 'Square Leg',
    'Third Man', 'Fine Leg', 'Deep Point', 'Deep Cover', 'Long Off', 'Long On',
    'Deep Mid-wicket', 'Deep Square Leg', 'Silly Point', 'Short Leg', 'Leg Slip',
    'Deep Extra Cover', 'Deep Fine Leg', 'Straight Hit', 'Cow Corner'
  ];

  const [currentDelivery, setCurrentDelivery] = useState({over: null, ball: null})
  const [deliveryCount, setDeliveryCount] = useState(0);
  const [ballByBall, setBallByBall] = useState([]);

  // const [score, setScore] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [overs, setOvers] = useState("0.0");
  const [RunRate1, setRunRate] = useState(0); 
  const [projected1, setProjected] = useState(0);

  const [teamStats, setTeamStats] = useState({
    teamA: { runs: 0, wickets: 0, balls: 0, boundaries: 0 },
    teamB: { runs: 0, wickets: 0, balls: 0, boundaries: 0 },
  });

  //////////////FieldStats
  const [fieldingStats, setFieldingStats] = useState({
    innerFielders: 0,
    outerFielders: 0,
    totalFielders: 0,
    positionChanges: 0,
    currentScenrio: "POWERPLAY"
  });

  // const [matchData, setMatchData] = useState(null);
  const isLegalBall = (ball) => !ball.isExtra || (ball.extraType !== "NB" || ball.extraType !=="WD" || ball.extraType !=="NO_BALL" || ball.extraType !=="WIDE");

  // Enhanced commentary system
  const [commentary, setCommentary] = useState([]);

  // Enhanced match simulation control
  const matchIntervalRef = useRef(null);
  const audioContextRef = useRef(null);

  ////////////////////////
  const handlePositionUpdate = async(movement) => {
    await cricketAPI.calculateFieldPositionMovement(movement);
    console.log("UPDATED FIELDING DATA ",fieldingData.currentPositions);

    setFieldingData(prev => ({
      ...prev, currentPosition: prev.currentPosition.map(p => p.player.id === movement.playerId ? {...p, position: movement.to} : p)
    }));
  };

  const switchInnings = async () => {
  const nextInnings = currentInnings + 1;

  try {
    await cricketAPI.switchInnings(matchId);
  } catch (err) {
    console.error("Failed to switch innings in backend", err);
    return; // stop if backend fails
  }

  // blockAutoSave.current = false;

  setInnings(prev => {
    const updated = { ...prev };
    updated[currentInnings] = {
      ...updated[currentInnings],
      completed: true
    };
    return updated;
  });

  setCurrentInnings(prev => {
    const next = prev === 1 ? 2 : 1;
    setViewInnings(next);
    return next;
  });

  setManualBall({
    batsman: "",
    bowler: "",
    outcome: "0"
  });

  setInningsData(prev => {
  const updated = { ...prev };

  if (updated[currentInnings]) {
    updated[currentInnings] = [...updated[currentInnings]];
  }

  if (!updated[nextInnings]) {
    updated[nextInnings] = [];
  }

  return updated;
});
};

useEffect(() => {
  if(!battingTeam?.length || !bowlingTeam?.length) return;

  setManualBall({
    batsman: battingTeam[0]?.id || "",
    bowler: bowlingTeam[0]?.id || "",
    outcome: 0
  });
}, [currentInnings]);

useEffect(() => {
  const battingKey = innings[currentInnings].teamKey;
  const bowlingKey = battingKey === 'teamA' ? 'teamB' : 'teamA';
  setBattingTeamPlayers(matchConfig.teams[battingKey].players);
  setBowlingTeamPlayers(matchConfig.teams[bowlingKey].players);
}, [currentInnings]);

  useEffect(() => {
  let legalBalls = 0;
  let totalRuns = 0;

  const updatedStats = {
    teamA: { runs: 0, wickets: 0, balls: 0, boundaries: 0 },
    teamB: { runs: 0, wickets: 0, balls: 0, boundaries: 0 },
  };

  ballByBall.forEach(ball => {
    const team = selectedTeam;
    if (!updatedStats[team]) return;

    const runsThisBall =
      (ball.runs || 0) + (ball.extraRuns || 0);

    updatedStats[team].runs += runsThisBall;
    totalRuns += runsThisBall;

    if(ball.runs === 4 || ball.runs === 6){
      updatedStats[team].boundaries +=1;
    }

    if (ball.isWicket) {
      updatedStats[team].wickets += 1;
    }

    const isLegal =
      !ball.isExtra ||
      (ball.extraType !== "NO_BALL" && ball.extraType !== "WIDE" && ball.extraType !== "NB" && ball.extraType !== "WD");

    if (isLegal) {
      updatedStats[team].balls += 1;
      legalBalls += 1;
    }
  });

  setTeamStats(updatedStats);

  const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
  setOvers(overs);

  const runRate =
    legalBalls > 0 ? ((totalRuns / legalBalls) * 6).toFixed(2) : 0;
  setRunRate(runRate);

  const TOTAL_BALLS = 120;
  const projected =
    legalBalls > 0
      ? Math.round((totalRuns / legalBalls) * TOTAL_BALLS)
      : 0;
  setProjected(projected);

}, [ballByBall, selectedTeam]);



useEffect(() => {
  const summary = calculateScoreboard(ballByBall);

  setScore(`${summary.runs}/${summary.wickets}`);
  setOvers(`${summary.overs}.${summary.ballsInOver}`);
  setRunRate(
    summary.legalBalls > 0
      ? (summary.runs / (summary.overs + summary.ballsInOver / 6)).toFixed(2)
      : "0.00"
  );
}, [ballByBall]);

  ////////////////////////
  // const battingTeam = matchConfig.currentInnings === 1 ? matchConfig.teams.teamA.players : matchConfig.teams.teamB.players;
  // const bowlingTeam = matchConfig.currentInnings === 1 ? matchConfig.teams.teamB.players : matchConfig.teams.teamA.players;

  const battingTeam = currentInnings === 1 ? team1Players : team2Players;
  const bowlingTeam = currentInnings === 1 ? team2Players : team1Players;
  const overBall = `${currentOver}.${currentBall}`;

  const activeTeam = backendTeams?.teamA?.name===matchConfig.teams.teamA.name ? backendTeams?.teamA : backendTeams?.teamB?.name===matchConfig.teams.teamB.name ? backendTeams?.teamB : null;  

  const availablePlayer = activeTeam?.player || [];
  const filterExistingPlayers = (backendPlayers || []).filter(p => p.team === matchConfig.teams[playerDialog.team]?.name);

  const team1 = matchConfig?.teams?.teamA || {players: []};
  const team2 = matchConfig?.teams?.teamB || {players: []};
  console.log("TEAM1: ",team1);
  console.log("TEAM2: ",team2);
  console.log("BACKEND PLAYERS: ",backendPlayers?.length);

  useEffect(() => {
    if(!battingTeam?.length || !bowlingTeam?.length) return; 

    setManualBall(prev => ({
      ...prev,
      batsman: battingTeam[0]?.id || "",
      bowler: bowlingTeam[0]?.id || ""
  }));
  }, [currentInnings]);

  useEffect(() => {
  if (!Array.isArray(backendPlayers) || !team1 || !team2) return;

  // Helper to match player to a team by team name or country (handles "IND" vs "India" etc.)
  const matchesTeam = (player, teamConfig) => {
    const teamName = teamConfig.name?.toLowerCase();
    const teamCountry = teamConfig.country?.toLowerCase();
    const playerTeam = player.team?.toLowerCase();
    const playerCountry = player.country?.toLowerCase();
    return playerTeam === teamName || playerTeam === teamCountry
      || playerCountry === teamName || playerCountry === teamCountry;
  };

  // Only initialize if empty
  setTeam1Players(prev =>
    prev.length === 0
      ? backendPlayers.filter(player => matchesTeam(player, team1))
      : prev
  );

  setTeam2Players(prev =>
    prev.length === 0
      ? backendPlayers.filter(player => matchesTeam(player, team2))
      : prev
  );

}, [backendPlayers, team1?.id, team2?.id]);

  useEffect(() => {
    if(!Array.isArray(backendPlayers)){
      setAvailablePlayers([]);
      return;
    }
    if(!matchConfig?.teams?.teamA?.name){
      setAvailablePlayers([]);
      return;
    }
    const teamName = matchConfig?.teams?.teamA?.name;
    console.log("backendPlayers TYPE: ",Array.isArray(backendPlayers),backendPlayers);
    const filterPlayers = backendPlayers.filter(player => player.team === teamName);
    setAvailablePlayers(filterPlayers);
  }, [backendPlayers, matchConfig?.teams?.teamA?.name]);

  // Enhanced match type configurations
  const matchTypes = {
    'T20': { overs: 20, description: 'Twenty20 International', powerplay: 6, maxBowlers: 4 },
    'ODI': { overs: 50, description: 'One Day International', powerplay: 10, maxBowlers: 10 },
    'Test': { overs: 90, description: 'Test Match (5 days)', powerplay: 0, maxBowlers: 0 },
    'Domestic': { overs: 50, description: 'Domestic One Day', powerplay: 10, maxBowlers: 10 },
    'T10': { overs: 10, description: 'T10 League', powerplay: 3, maxBowlers: 2 },
    'The Hundred': { overs: 20, description: 'The Hundred', powerplay: 6, maxBowlers: 5 }
  };

  // Countries and states data
  const countries = [
    'India', 'Australia', 'England', 'New Zealand', 'South Africa', 
    'Pakistan', 'Sri Lanka', 'Bangladesh', 'West Indies', 'Afghanistan'
  ];

  const indianStates = Object.keys(domesticTeams);

  // Enhanced player roles and specializations
  const playerRoles = [
    'Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper', 
    'Batsman/Wicketkeeper', 'Spin Bowler', 'Fast Bowler'
  ];

  const battingStyles = ['Right-handed', 'Left-handed', 'Switch-hitter'];
  const bowlingStyles = [
    'Right-arm fast', 'Right-arm fast-medium', 'Right-arm medium', 'Right-arm offbreak',
    'Right-arm legbreak', 'Left-arm fast', 'Left-arm fast-medium', 'Left-arm medium',
    'Left-arm orthodox', 'Left-arm wrist-spin'
  ];

  const playerSpecialties = [
    'Power Hitter', 'Anchor', 'Finisher', 'Death Bowler', 'Powerplay Specialist',
    'Middle-over Specialist', 'Swing Bowler', 'Spin Wizard', 'All-round Capability',
    'Safe Hands', 'Quick Reflexes'
  ];

  // Enhanced fielding positions with categories
  const FIELD_POSITION_CATEGORIES = {
    'Close-in': ['Slip', 'Gully', 'Short Leg', 'Leg Slip', 'Silly Point'],
    'Inner Ring': ['Point', 'Cover', 'Mid-off', 'Mid-on', 'Mid-wicket', 'Square Leg'],
    'Outfield': ['Third Man', 'Fine Leg', 'Deep Point', 'Deep Cover', 'Long Off', 'Long On', 
                 'Deep Mid-wicket', 'Deep Square Leg', 'Sweeper Cover', 'Sweeper Leg'],
    'Boundary': ['Deep Extra Cover', 'Deep Fine Leg', 'Straight Hit', 'Cow Corner']
  };

  ///////////////////fieldingPositions
  const liveFieldingPositions = useMemo(() => {
    return[...team1.players, ...team2.players].filter(p => p.fieldingPosition)
    .map((p,index) => ({
      playerId: p.id ?? index,
      playerName: p.name,
      positionName: p.fieldingPosition
    }));
  },[team1.players, team2.players]);

  // Enhanced sound effects
  const playSound = (type) => {
    if (!soundEnabled || !audioContextRef.current) return;

    try {
      const audioContext = audioContextRef.current;
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      switch (type) {
        case 'boundary':
          oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
          break;
        case 'wicket':
          oscillator.frequency.setValueAtTime(220.00, audioContext.currentTime); // A3
          break;
        case 'six':
          oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime); // G5
          break;
        default:
          oscillator.frequency.setValueAtTime(329.63, audioContext.currentTime); // E4
      }

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.warn('Audio playback failed:', error);
    }
  };

  /////////////////
  // const matchData = {
  //   id: matchConfig?.matchId || matchConfig?.id,
  //   currentOver: currentOver,
  //   isLive: matchStatus === 'running',
  //   totalovers: matchConfig.totalOvers,
  //   matchType: matchConfig.matchType,
  //   teams: [team1, team2],
  // };

 const handlePositionChange = ({
  playerId,
  playerName,
  teamName,
  from,
  to
}) => {
  setFieldingMovements(prev => [
    ...prev,
    {
      //id: Date.now(),
      playerId,
      playerName,
      teamName,
      fromPosition: from,
      toPosition: to,
      overBall: overBall,
      timestamp: new Date().toISOString()
    }
  ]);

  //console.log("MATCH ID BEING SENT: ",matchData.id);
  axios.post("http://localhost:8080/api/cricket/field-position-movements", {
    matchId: matchId, playerId,
    fromPosition: from,
    playerName: playerName,
    toPosition: to,
    overNumber: currentOver,
    ballNumber: currentBall,
    movementType: "TACTICAL"
  }).catch(err => {
    console.error("Failed to save fielding movement", err);
  });
};

///////////
const handleSaveEdit = async () => {
  try {
    const generateCommentary = (outcome) => {
      if(outcome === 0) return "Dot ball.";
      if(outcome === 1) return "Single taken.";
      if(outcome === 2 || outcome === 3) return "Good running between the wickets.";
      if(outcome === 4) return "FOUR! Cracking shot.";
      if(outcome === 6) return "SIX! Massive hit!";
      if(outcome === "W") return "WICKET! Gone!";
      if(outcome === "NB") return "No ball!";
      if(outcome === "WD") return "Wide ball!";

      return "";
    }
    const commentaryText = generateCommentary(manualBall.outcome);

    const allPlayers = [...(team1?.players || []), ...(team2?.players || [])];

    const batsmanName =
  allPlayers.find(p => p.id === manualBall.batsman)?.name || "Unknown Batsman";

const bowlerName =
  allPlayers.find(p => p.id === manualBall.bowler)?.name || "Unknown Bowler";

setCommentary(prev => [
  {
    ball: `${currentOver}.${currentBall}`, // use actual counters
    batsman: batsmanName,
    bowler: bowlerName,
    text: commentaryText,
    timestamp: new Date().toLocaleTimeString(),
  },
  ...prev,
]);

    const updatedBall = {
      id: editingBallId,
      batsmanId: manualBall.batsman,
      bowlerId: manualBall.bowler,
      runs: Number(manualBall.outcome),
      isWicket: manualBall.outcome === "W",
      isExtra: ["NB","WD"].includes(manualBall.outcome),
      extraType: manualBall.outcome === "NB" ? "NO_BALL" : manualBall.outcome === "WD" ? "WIDE" : null,
      extraRuns: ["NB","WD"].includes(manualBall.outcome) ? 1 : 0,
      commentary: commentaryText,
    };

    await cricketAPI.editBall(matchId, editingBallId, {
      batsmanId: manualBall.batsman,
      bowlerId: manualBall.bowler,
      runs: typeof manualBall.outcome === "number" ? manualBall.outcome : 0,
      isWicket: manualBall.outcome === "W",
      isExtra: ["NB", "WD"].includes(manualBall.outcome),
      extraType: manualBall.outcome === "NB" ? "NO_BALL" :
                 manualBall.outcome === "WD" ? "WIDE" : null,
      extraRuns: ["NB", "WD"].includes(manualBall.outcome) ? 1 : 0,
      commentaryText
    });

    setInningsData(prev => ({
      ...prev, [viewInnings] : prev[viewInnings].map(ball => ball.id === editingBallId ? {...ball, ...updatedBall} : ball)
    }));

    setEditingBallId(null);
    setManualBall({batsman: "", bowler: "", outcome: ""});
    //resetManualBall();

  } catch (err) {
    console.error("Edit failed", err);
  }
};

///////////////FieldStats
const fieldersArray = useMemo(() => {
  if (
    !fieldingData ||
    !fieldingData.currentPositions ||
    typeof fieldingData.currentPositions !== "object"
  ) {
    return [];
  }

  return Object.values(fieldingData.currentPositions);
}, [fieldingData]);

  useEffect(() => {
  console.log("useEffect reached, fieldersArray =", fieldersArray);

  if (!fieldersArray.length){
    setFieldingStats({
      innerFielders: 0,
      outerFielders: 0,
      totalFielders: 0,
      positionChanges: 0,
      currentScenrio: matchConfig?.currentScenario || "POWERPLAY"
    })
  }

  const stats = resolveFieldingStats({
    fielders: fieldersArray,
    previousFielders: null,
    ballByBall,
    matchConfig
  });

  setFieldingStats(stats);
}, [fieldersArray, ballByBall, matchConfig]);


  // Function to initialize backend with demo data
  const initializeBackendData = async () => {
    try {
      console.log('🔄 Initializing backend with demo data...');
      
      // Create demo teams
      const demoTeams = [
        { name: 'India', country: 'India', isInternational: true },
        { name: 'Australia', country: 'Australia', isInternational: true },
        { name: 'Chennai Super Kings', country: 'India', isInternational: false },
        { name: 'Mumbai Indians', country: 'India', isInternational: false },
      ];

      const createdTeams = [];
      for (const teamData of demoTeams) {
        try {
          const team = await cricketAPI.createTeam(teamData);
          createdTeams.push(team);
          console.log('✅ Created team:', team.name);
        } catch (error) {
          console.log('⚠️ Team might already exist:', teamData.name);
        }
      }

      // Create demo players
      const demoPlayers = [
        {
          fname: 'Virat',
          lname: 'Kohli',
          displayName: 'vk',
          role: 'Batsman',
          jerseyNumber: 18,
          country: 'India',
          team: 'India',
          isInternational: true,
          battingStyle: 'Right-handed',
          bowlingStyle: 'Right-arm medium',
          specialty: 'Anchor'
        },
        {
          fname: 'Jasprit',
          lname: 'Bumrah',
          displayName: 'jb',
          role: 'Bowler',
          jerseyNumber: 93,
          country: 'India',
          team: 'India',
          isInternational: true,
          battingStyle: 'Right-handed',
          bowlingStyle: 'Right-arm fast',
          specialty: 'Death Bowler'
        },
        {
          fname: 'MS',
          lname: 'Dhoni',
          displayName: 'msd',
          role: 'Wicketkeeper',
          jerseyNumber: 7,
          country: 'India',
          team: 'Chennai Super Kings',
          isInternational: false,
          battingStyle: 'Right-handed',
          bowlingStyle: 'Right-arm medium',
          specialty: 'Finisher'
        },
        {
          fname: 'Rohit',
          lname: 'Sharma',
          displayName: 'rs',
          role: 'Batsman',
          jerseyNumber: 45,
          country: 'India',
          team: 'Mumbai Indians',
          isInternational: false,
          battingStyle: 'Right-handed',
          bowlingStyle: 'Right-arm offbreak',
          specialty: 'Power Hitter'
        },
        {
          fname: 'David',
          lname: 'Warner',
          displayName: 'dw',
          role: 'Batsman',
          jerseyNumber: 31,
          country: 'Australia',
          team: 'Australia',
          isInternational: true,
          battingStyle: 'Left-handed',
          bowlingStyle: 'Right-arm legbreak',
          specialty: 'Powerplay Specialist'
        },
      ];

      const createdPlayers = [];
      for (const playerData of demoPlayers) {
        try {
          const player = await cricketAPI.createPlayer(playerData);
          createdPlayers.push(player);
          console.log('✅ Created player:', player.displayName);
        } catch (error) {
          console.log('⚠️ Player might already exist:', playerData.displayName);
        }
      }

      console.log('🎉 Backend initialization completed');
      return { teams: createdTeams, players: createdPlayers };
    } catch (error) {
      console.error('❌ Failed to initialize backend data:', error);
      throw error;
    }
  };

  // Enhanced backend connectivity with exponential backoff
  const checkBackendConnectivity = useCallback(async () => {
  try {
    const response = await cricketAPI.healthCheck();
    console.log("Health raw response:", response);

    // Handle BOTH cases
    const status =
      response?.data?.status ||   // axios full response
      response?.status;           // direct data return

    if (status === "OK" || response?.status === 200) {
      setBackendOnline(true);
      setConnectionRetries(0);
      setCheckingBackend(false);
      return true;
    }

    setBackendOnline(false);
    setCheckingBackend(false);
    return false;

  } catch (error) {
    console.error("Health check error:", error);
    setBackendOnline(false);
    setConnectionRetries(prev => prev + 1);
    setCheckingBackend(false);
    return false;
  }
}, [setBackendOnline, setConnectionRetries]);


  // Enhanced data loading with progress tracking
//   const loadBackendData = useCallback(async () => {

//   // 🔥 SESSION GUARD
//   if (hasLoadedBackend) {
//     console.log("Backend already loaded this session. Skipping.");
//     return;
//   }

//   try {
//     setLoading(true);
//     setError(null);

//     const isOnline = await checkBackendConnectivity();

//     if (!isOnline) {
//       setError("Backend server is not running.");
//       return;
//     }

//     const [playersRes, teamsRes, matchesRes] = await Promise.all([
//       cricketAPI.getPlayers(),
//       cricketAPI.getTeams(),
//       cricketAPI.getMatches(),
//     ]);

//     setBackendPlayers(playersRes?.data || []);
//     setBackendTeams(teamsRes?.data || []);
//     setBackendMatches(matchesRes?.data || []);

//     // ✅ MARK AS LOADED
//     setHasLoadedBackend(true);

//     console.log("Backend loaded successfully.");

//   } catch (err) {
//     console.error("Backend load failed:", err);
//     setError("Failed to load backend data.");
//   } finally {
//     setLoading(false);
//   }

// }, [
//   hasLoadedBackend,
//   checkBackendConnectivity,
//   setBackendPlayers,
//   setBackendTeams,
//   setBackendMatches,
//   setHasLoadedBackend
// ]);

  // Snackbar utility
  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  // Enhanced initialization — check backend on mount
  useEffect(() => {
    checkBackendConnectivity();
  }, [checkBackendConnectivity]);

useEffect(() => {
  if (backendOnline) return;

  const interval = setInterval(() => {
    if (connectionRetries < 5) {
      checkBackendConnectivity();
    }
  }, 10000);

  return () => clearInterval(interval);

}, [backendOnline, connectionRetries, checkBackendConnectivity]);

useEffect(() => {
  const interval = setInterval(() => {
    if (autoSave && matchStatus !== 'stopped') {
      saveMatchState();
    }
  }, 30000);

  return () => clearInterval(interval);

}, [autoSave, matchStatus]);

  // Enhanced Backend Status Component
  const BackendStatus = () => (
    <Box sx={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: 1, 
      mb: 2, 
      p: 2, 
      borderRadius: 2, 
      bgcolor: backendOnline ? 'success.light' : 'error.light',
      color: 'white',
      transition: 'all 0.3s ease'
    }}>
      {checkingBackend ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CircularProgress size={20} sx={{ color: 'white' }} />
          <Typography variant="body2">Checking backend connection...</Typography>
        </Box>
      ) : (
        <>
          <Badge
            variant="dot"
            color={backendOnline ? "success" : "error"}
            sx={{ '& .MuiBadge-dot': { width: 12, height: 12 } }}
          >
            <Wifi sx={{ fontSize: 24 }} />
          </Badge>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" fontWeight="bold">
              {backendOnline ? `Backend Online` : `Backend Offline`}
            </Typography>
            <Typography variant="caption">
              {backendOnline 
                ? 'Connected to cricket analytics backend' 
                : 'Running in demo mode with enhanced data'
              }
            </Typography>
          </Box>
          {!backendOnline && (
            <Button 
              size="small" 
              onClick={loadBackendData}
              startIcon={<Refresh />}
              disabled={checkingBackend}
              variant="contained"
              sx={{ bgcolor: 'white', color: 'error.main', '&:hover': { bgcolor: 'grey.100' } }}
            >
              Retry
            </Button>
          )}
          {connectionRetries > 0 && (
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              (Retry {connectionRetries}/5)
            </Typography>
          )}
        </>
      )}
    </Box>
  );

  // Enhanced match initialization
  const initializeMatch = () => {
    setMatchStatus('stopped');
    setCurrentOver(0);
    setCurrentBall(0);
    setMatchTime(0);
    setBallHistory([]);
    setCommentary([]);
    
    setMatchConfig(prev => ({
      ...prev,
      matchEvents: [],
      toss: { winner: null, decision: null },
      teams: {
        teamA: { 
          ...prev.teams.teamA, 
          score: 0, 
          wickets: 0, 
          overs: 0,
          powerplayRuns: 0,
          powerplayWickets: 0
        },
        teamB: { 
          ...prev.teams.teamB, 
          score: 0, 
          wickets: 0, 
          overs: 0,
          powerplayRuns: 0,
          powerplayWickets: 0
        },
      },
    }));
    
    setMatchStats({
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
    
    setFieldingData({ 
      teamA: [], 
      teamB: [], 
      currentPositions: {},
      fieldingStrategies: { teamA: 'standard', teamB: 'standard' }
    });
    
    showSnackbar('Match initialized and ready to start', 'success');
  };

  // Enhanced auto-save functionality
  const saveMatchState = () => {
    const matchState = {
      matchConfig,
      ballHistory,
      matchStats,
      fieldingData,
      currentOver,
      currentBall,
      matchTime,
      matchStatus,
      timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('cricketMatchState', JSON.stringify(matchState));
    console.log('💾 Match state auto-saved');
  };

  const loadMatchState = () => {
    const savedState = localStorage.getItem('cricketMatchState');
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        // Implement state restoration logic here
        showSnackbar('Match state restored from auto-save', 'info');
      } catch (error) {
        console.error('Failed to load match state:', error);
      }
    }
  };

  useEffect(() => {
  if (matchMode === 'MANUAL' && matchIntervalRef.current) {
    clearInterval(matchIntervalRef.current);
    matchIntervalRef.current = null;
  }

  if (matchMode === 'AUTO' && matchStatus === 'running' && !matchIntervalRef.current) {
    matchIntervalRef.current = setInterval(() => {
      setMatchTime(prev => prev + 1);
      simulateBall();
    }, matchSpeed);
  }
}, [matchMode]);

  useEffect(() => {
  // Stop any existing interval
  if (matchIntervalRef.current) {
    clearInterval(matchIntervalRef.current);
    matchIntervalRef.current = null;
  }

  // Start auto simulation ONLY in AUTO mode
  if (matchStatus === 'running' && matchMode === 'AUTO') {
    matchIntervalRef.current = setInterval(() => {
      setMatchTime(prev => prev + 1);
      simulateBall();
    }, matchSpeed);
  }

  // Cleanup on unmount
  return () => {
    if (matchIntervalRef.current) {
      clearInterval(matchIntervalRef.current);
      matchIntervalRef.current = null;
    }
  };
  }, [matchMode, matchStatus, matchSpeed]);

  // Update team configuration based on match type
  useEffect(() => {
    const isInternational = matchConfig.matchLevel === 'international';
    const isT20 = matchConfig.matchType === 'T20';
    
    setMatchConfig(prev => ({
      ...prev,
      totalOvers: matchTypes[prev.matchType].overs,
      teams: {
        teamA: { 
          ...prev.teams.teamA, 
          isInternational,
          name: isInternational ? 'India' : (isT20 ? 'Chennai Super Kings' : 'Mumbai'),
          state: isInternational ? '' : (isT20 ? '' : 'Maharashtra')
        },
        teamB: { 
          ...prev.teams.teamB, 
          isInternational,
          name: isInternational ? 'Australia' : (isT20 ? 'Mumbai Indians' : 'Delhi'),
          state: isInternational ? '' : (isT20 ? '' : 'Delhi')
        },
      },
    }));
  }, [matchConfig.matchType, matchConfig.matchLevel]);

  // Enhanced player management with validation
  const validatePlayer = (player) => {
    const errors = [];
    
    if (!player.name.trim()) errors.push('Player name is required');
    if (!player.role) errors.push('Player role is required');
    if (!player.jersey) errors.push('Jersey number is required');
    if (player.jersey && (player.jersey < 1 || player.jersey > 999)) errors.push('Jersey number must be between 1 and 999');
    
    return errors;
  };

  ///////////////////
  const onDeleteBall = (ballId) => {
    if(!window.confirm("Delete this ball ?")) return;
    setBalls(prev => prev.filter(ball => ball.id !== ballId));
  };

  const onEditBall = (ball) => {
    setEditingBallId(ball.id);

    setManualBall({
      batsman: ball.batsmanId ?? '',
      bowler: ball.bowlerId ?? '',
      outcome: ball.runs ?? '',
      commentary: ball.commentary ?? ''
    });
  };

const onSaveEditedBall = (updatedBall) => {
  setInningsData(prev => ({
    ...prev,
    [viewInnings]: prev[viewInnings].map(ball =>
      ball.id === updatedBall.id
        ? { ...ball, ...updatedBall }
        : ball
    )
  }));

  setEditingBallId(null);
  setManualBall({
    batsman: '',
    bowler: '',
    outcome: '',
    commentary: ''
  });
};

// const findNextBall = (balls) => {
//   let over = 0;
//   const usedBalls = new Set(balls.map(b => `${b.over}.${b.ball}`));

//   while(true){
//     for(let ball = 1 ; ball <= 6; ball++){
//       const key = '${over}.${ball}';
//       if(!usedBalls.has(key)){
//         return {over, ball};
//       }
//     }
//     over++;
//   }
// };


//  const blockAutoSave = useRef(false);
  const handleEditBallSuccess = (updatedBall) => {
    setInningsData(prev => ({
      ...prev, [viewInnings] : prev[viewInnings].map(ball => ball.id === updatedBall.id ? updatedBall : ball)
    }));
  };

  const handleAddBallSuccess = (savedBall) => {
      const balls = Array.isArray(savedBall) ? savedBall : [savedBall];
      console.log("Saved ball",savedBall);
      
      setInningsData(prev => ({
        ...prev, [currentInnings] : savedBall
      }));
  };

  useEffect(() => {
  if (!matchId) return;

  const loadBalls = async () => {
    try {
      const res = await cricketAPI.getBallByBallData(matchId);
      setCommentary(res.data || []);
    } catch (err) {
      console.error("Failed to load ball-by-ball", err);
    }
  };

  loadBalls();
}, [matchId]);

///////////////
useEffect(() => {
  console.log("Match id:", matchId);
}, [matchId]);

 const addManualBall = async () => {
  if (!matchId) {
    console.error("matchId not available yet");
    showSnackbar("Match not initialised", "error");
    return;
  }

  const allPlayers = [...(matchData?.team1?.players || []), ...(matchData?.team2?.players || [])];

  // if(blockAutoSave.current){
  //   console.warn("Auto-save blocked, cannot add ball now");
  //   return;
  // }

  let ballToSend = currentBall;
  let overToSend = currentOver;

  if (ballToSend > 6) {
    ballToSend = 1;
    overToSend = currentOver + 1;
  }

  try {
    const delivery = buildDeliveryFromOutcome(manualBall.outcome);

    if(!delivery.isExtra){
      setLegalBalls(prev => prev + 1);
    }

    const boundaryRuns = delivery.isExtra ? delivery.runs + (delivery.extraRuns || 0) : delivery.runs;
    if(boundaryRuns === 4){
      setMatchStats(prev => ({
        ...prev, boundaries: {...prev.boundaries, fours: prev.boundaries.fours + 1}
      }));
    }
    if(boundaryRuns === 6){
      setMatchStats(prev => ({
        ...prev, boundaries: { ...prev.boundaries, sixes: prev.boundaries.sixes + 1}
      }));
    }

    setMatchStats(prev => {
      const runs = editingBallId ? editingBallId.runs : matchConfig.teams[selectedTeam].score;
      const overs = legalBalls / 6;
      return{
        ...prev,
        runRate: overs > 0 ? (runs / overs).toFixed(2) : 0
      };
    });

    let displayOver = currentOver;
    let displayBall = currentBall + 1;

    await cricketAPI.addBall(matchId, {
      innings: matchConfig.currentInnings,
      batsmanId: manualBall.batsman,
      bowlerId: manualBall.bowler,
      runs: delivery.runs,
      isWicket: delivery.isWicket,
      wicketType: delivery.wicketType,
      isExtra: delivery.isExtra,
      extraType: delivery.extraType,
      extraRuns: delivery.extraRuns,
      fielderId: delivery.fielderId || null,
      deliveryType: "MANUAL"
    });
    
    const res = await cricketAPI.getBallByBallData(matchId);

    const lastBall = res.data.at(-1);
    setCurrentOver(lastBall.over);
    setCurrentBall(lastBall.ball);

   const batsmanName =
  allPlayers.find(p => String(p.id) === String(manualBall.batsmanId))?.name
  || "Unknown Batsman";

const bowlerName =
  allPlayers.find(p => String(p.id) === String(manualBall.bowlerId))?.name
  || "Unknown Bowler";

  console.log("COMMENTARY DEBUG", {
  outcome: manualBall.outcome,
  generated: commentary
});

setCommentary(prev => [
  {
    ball: `${currentOver}.${currentBall}`, 
    batsman: batsmanName,
    bowler: bowlerName,
    text: commentary,
    timestamp: new Date().toLocaleTimeString(),
  },
  ...prev,
]);
    

    const runsToAdd = delivery.runs + (delivery.isExtra ? delivery.extraRuns || 0 : 0);

setInnings(prev => {
  const updated = structuredClone(prev);

  const inn = updated[currentInnings];  

  inn.runs += runsToAdd;
  inn.balls += delivery.isExtra ? 0 : 1;

  if (delivery.isWicket) {
    inn.wickets += 1;
  }

  return updated;
});

  const batsmanObj = battingTeam.find(
  p => String(p.id) === String(manualBall.batsman)
);

const bowlerObj = bowlingTeam.find(
  p => String(p.id) === String(manualBall.bowler)
);

// if(displayBall > 6){
//   displayBall = 1;
//   displayOver = displayOver + 1;
// }


handleAddBallSuccess(res.data);

  } catch (err) {
    console.error("Add ball failed", err);
    showSnackbar("Failed to add ball", "error");
  }
};

const buildDeliveryFromOutcome = (outcome) => {
  if (outcome === 'W') {
    return {
      runs: 0,
      isWicket: true,
      wicketType: "UNKNOWN",
      isExtra: false,
      extraType: null,
      extraRuns: 0
    };
  }

  if (outcome === 'WD') {
    return {
      runs: 0,
      isWicket: false,
      isExtra: true,
      extraType: "WIDE",
      extraRuns: 1
    };
  }

  if (outcome === 'NB') {
    return {
      runs: 0,
      isWicket: false,
      isExtra: true,
      extraType: "NO_BALL",
      extraRuns: 1
    };
  }

  return {
    runs: Number(outcome),
    isWicket: false,
    isExtra: false,
    extraType: null,
    extraRuns: 0
  };
};

  const addPlayer = async () => {
    const validationErrors = validatePlayer(newPlayer);
    if (validationErrors.length > 0) {
      showSnackbar(validationErrors.join(', '), 'error');
      return;
    }

    try {
      setLoading(true);
      let playerData;
      if (newPlayer.fromExisting && newPlayer.selectedPlayer) {
        playerData = {
          ...newPlayer.selectedPlayer,
          jerseyNumber: parseInt(newPlayer.jersey),
          fieldingPosition: newPlayer.fieldingPosition,
        };
      } else {
        playerData = {
          fname: newPlayer.name.split(' ')[0] || newPlayer.name,
          lname: newPlayer.name.split(' ').slice(1).join(' ') || 'Player',
          displayName: newPlayer.name,
          role: newPlayer.role,
          jerseyNumber: parseInt(newPlayer.jersey),
          fieldingPosition: newPlayer.fieldingPosition,
          battingStyle: newPlayer.battingStyle,
          bowlingStyle: newPlayer.bowlingStyle,
          specialty: newPlayer.specialty,
          country: matchConfig.teams[playerDialog.team].country,
          state: matchConfig.teams[playerDialog.team].state,
          isInternational: matchConfig.teams[playerDialog.team].isInternational,
          team: matchConfig.teams[playerDialog.team].name,
        };
        
        if (backendOnline) {
          try {
            const savedPlayer = await cricketAPI.createPlayer(playerData);
            playerData = savedPlayer;
            setBackendPlayers(prev => [...prev, savedPlayer]);
            //setAvailablePlayers(prev => [...prev, savedPlayer]);
            if(playerDialog.team === 'teamA'){
              setTeam1Players(prev => [...prev,playerData]);
            }
            else{
              setTeam2Players(prev =>[...prev,playerData]);
            }
          } catch (err) {
            console.warn('Failed to save player to backend, using local data:', err);
          }
        }
      }

      setMatchConfig(prev => ({
        ...prev,
        teams: {
          ...prev.teams,
          [playerDialog.team]: {
            ...prev.teams[playerDialog.team],
            players: [...prev.teams[playerDialog.team].players, playerData],
          },
        },
      }));

      if(playerDialog.team === 'teamA'){
        setTeam1Players(prev => [...prev,playerData]);
      }
      else{
        setTeam2Players(prev => [...prev, playerData]);
      }

      addMatchEvent('PLAYER_ADDED', `Player ${playerData.displayName} added to ${matchConfig.teams[playerDialog.team].name}`);
      showSnackbar(`Player ${playerData.displayName} added successfully`, 'success');
      
      closePlayerDialog();
      // setMatchConfig(prev => {
      //   const teamKey = playerDialog.team;
      //   return{
      //     ...prev,
      //     teams : {
      //       ...prev.teams,
      //       [teamKey]: {
      //         ...prev.teams[teamKey],
      //         players : [ ...(prev.teams[teamKey].players || []), playerData]
              
      //       }
      //     }
      //   };
      // });
      setPlayerDialog({open:false, team:null, player:null});
      
    } catch (err) {
      console.error('Failed to add player:', err);
      showSnackbar(err.message || 'Failed to add player', 'error');
    } finally {
      setLoading(false);
    }
  };


  const fetchBallHistory = async () => {
    const res = await cricketAPI.getMatchCommentary(matchId);
    setBallHistory(Array.isArray(res.data) ?  res.data : []); 
  };

  // Enhanced match simulation with realistic outcomes
  const commitBall = async (ballData) => {
    console.log("ADD BALL PAYLOAD: ",ballData);
    console.log("MATCH ID: ", matchId);
  try{
    await cricketAPI.addBall(matchId, ballData);
    await fetchBallHistory();

    //addCommentary(ballData);

    // Update statistics and score
    updateMatchData(ballData);
    updateFieldingPositions(ballData);
  
  // Sounds
  if (ballData.outcome === 4 || ballData.outcome === 6) {
    playSound(ballData.outcome === 6 ? 'six' : 'boundary');
  } else if (ballData.outcome === 'W') {
    playSound('wicket');
  }

  // Over progression
  if (!['WD', 'NB'].includes(ballData.outcome)) {
    if (currentBall === 5) {
      setCurrentOver(prev => prev + 1);
      setCurrentBall(0);
      addMatchEvent('OVER_COMPLETED', `Over ${currentOver + 1} completed`);

      if (isMaidenOver()) {
        setMatchStats(prev => ({ ...prev, maidenOvers: prev.maidenOvers + 1 }));
        addCommentary({ description: "Maiden over! Excellent bowling!" });
      }

      if (currentOver + 1 >= matchConfig.totalOvers) {
        completeMatch();
      }
    } else {
      setCurrentBall(prev => prev + 1);
    }
  }
  }catch (err){
    console.error("failed to commit ball ",err);
  }
};

  //updateMatchStats();


  const simulateBall = () => {
    const currentTeam = matchConfig.teams[selectedTeam];
    const isPowerplay = currentOver < matchConfig.matchRules.powerplayOvers;
    
    // Enhanced outcome probabilities based on match situation
    const baseOutcomes = [
      { outcome: 0, weight: 30, description: 'Dot ball' },
      { outcome: 1, weight: 25, description: 'Single' },
      { outcome: 2, weight: 15, description: 'Double' },
      { outcome: 3, weight: 5, description: 'Triple' },
      { outcome: 4, weight: 12, description: 'Boundary FOUR' },
      { outcome: 6, weight: 6, description: 'Boundary SIX' },
      { outcome: 'W', weight: 4, description: 'Wicket' },
      { outcome: 'WD', weight: 1.5, description: 'Wide' },
      { outcome: 'NB', weight: 1, description: 'No ball' },
      { outcome: 'LB', weight: 0.3, description: 'Leg bye' },
      { outcome: 'B', weight: 0.2, description: 'Bye' },
    ];

    // Adjust weights based on match situation
    let adjustedOutcomes = [...baseOutcomes];
    
    // More boundaries in powerplay
    if (isPowerplay) {
      adjustedOutcomes = adjustedOutcomes.map(out => 
        out.outcome === 4 ? { ...out, weight: out.weight + 3 } :
        out.outcome === 6 ? { ...out, weight: out.weight + 2 } : out
      );
    }
    
    // More wickets when team is doing well
    if (currentTeam.score > matchStats.projectedScore * 0.8) {
      adjustedOutcomes = adjustedOutcomes.map(out => 
        out.outcome === 'W' ? { ...out, weight: out.weight + 2 } : out
      );
    }

    const totalWeight = adjustedOutcomes.reduce((sum, out) => sum + out.weight, 0);
    let random = Math.random() * totalWeight;
    
    let selectedOutcome;
    for (const outcome of adjustedOutcomes) {
      random -= outcome.weight;
      if (random <= 0) {
        selectedOutcome = outcome;
        break;
      }
    }

    const currentBatsman = getRandomPlayer(selectedTeam, 'Batsman');
    const currentBowler = getRandomPlayer(selectedTeam === 'teamA' ? 'teamB' : 'teamA', 'Bowler');
//     const fieldingPositions = useMemo(() => {
//   return [...teamA.players, ...teamB.players]
//     .filter(p => p.fieldingPosition)
//     .map((p, index) => ({
//       playerId: p.id ?? index,
//       playerName: p.name,
//       positionName: p.fieldingPosition
//     }));
// }, [teamA.players, teamB.players]);

   const ballData = {
  innings: 1,
  // over: currentOver,
  // ball: currentBall + 1,

  batsmanId: currentBatsman.id,
  bowlerId: currentBowler.id,

  runs: typeof selectedOutcome.outcome === "number"
    ? selectedOutcome.outcome
    : 0,

  isExtra: false,
  extraType: null,
  extraRuns: 0,

  isWicket: selectedOutcome.outcome === "W",
  wicketType: selectedOutcome.outcome === "W" ? "BOWLED" : null,

  fielderId: null,
  deliveryType: "MANUAL"
};

    // Update ball history with enhanced commentary
    // setBallHistory(prev => [ballData, ...prev.slice(0, 99)]);
    // addCommentary(ballData);

    // Update statistics and score
    // updateMatchData(ballData);
    updateFieldingPositions(ballData);

    // Play sound effects
    if (selectedOutcome.outcome === 4 || selectedOutcome.outcome === 6) {
      playSound(selectedOutcome.outcome === 6 ? 'six' : 'boundary');
    } else if (selectedOutcome.outcome === 'W') {
      playSound('wicket');
    }

    // Update over progress
    if (!['WD', 'NB'].includes(selectedOutcome.outcome)) {
      if (currentBall === 5) {
        setCurrentOver(prev => prev + 1);
        setCurrentBall(0);
        addMatchEvent('OVER_COMPLETED', `Over ${currentOver + 1} completed`);
        
        // Check for maiden over
        if (isMaidenOver()) {
          setMatchStats(prev => ({ ...prev, maidenOvers: prev.maidenOvers + 1 }));
          addCommentary({ description: "Maiden over! Excellent bowling!" });
        }
        
        if (currentOver + 1 >= matchConfig.totalOvers) {
          completeMatch();
        }
      } else {
        setCurrentBall(prev => prev + 1);
      }
    }
    commitBall(ballData);
    // updateMatchStats();
  };

  // Enhanced commentary system
  const addCommentary = (ballData) => {
  const entry = buildCommentaryEntry(ballData);

  // setCommentary((prev) => [entry, ...prev].slice(0, 50));
};

  // Enhanced match data update
  const updateMatchData = (ballData) => {
    const outcome = ballData.outcome;
    const isExtra = ['WD', 'NB', 'LB', 'B'].includes(outcome);
    const isWicket = outcome === 'W';
    const isBoundary = outcome === 4 || outcome === 6;

    setMatchConfig(prev => {
      const newTeams = { ...prev.teams };
      const currentTeam = newTeams[selectedTeam];

      if (isWicket) {
        currentTeam.wickets += 1;
        if (ballData.over < matchConfig.matchRules.powerplayOvers) {
          currentTeam.powerplayWickets += 1;
        }
      } else if (isExtra) {
        currentTeam.score += 1;
        if (ballData.over < matchConfig.matchRules.powerplayOvers) {
          currentTeam.powerplayRuns += 1;
        }
      } else if (typeof outcome === 'number') {
        currentTeam.score += outcome;
        if (ballData.over < matchConfig.matchRules.powerplayOvers) {
          currentTeam.powerplayRuns += outcome;
        }
      }

      return { ...prev, teams: newTeams };
    });

    // Update match stats
    setMatchStats(prev => {
      const newStats = { ...prev };
      
      if (outcome === 0) newStats.dotBalls += 1;
      if (outcome === 4) newStats.boundaries.fours += 1;
      if (outcome === 6) newStats.boundaries.sixes += 1;
      if (outcome === 'WD') newStats.extras.wides += 1;
      if (outcome === 'NB') newStats.extras.noBalls += 1;
      if (outcome === 'LB') newStats.extras.legByes += 1;
      if (outcome === 'B') newStats.extras.byes += 1;

      return newStats;
    });

    // Add match event
    if (isWicket) {
      addMatchEvent('WICKET', `${ballData.batsman?.name} got out`, ballData);
    } else if (isBoundary) {
      addMatchEvent('BOUNDARY', `${outcome === 6 ? 'SIX' : 'FOUR'} runs scored`, ballData);
    } else if (isExtra) {
      addMatchEvent('EXTRA', `${getExtraDescription(outcome)}`, ballData);
    } else if (outcome > 0) {
      addMatchEvent('RUNS', `${outcome} run(s) scored`, ballData);
    }
  };

  const getExtraDescription = (outcome) => {
    const descriptions = {
      'WD': 'Wide bowled',
      'NB': 'No-ball bowled',
      'LB': 'Leg bye taken',
      'B': 'Bye taken'
    };
    return descriptions[outcome] || 'Extra';
  };

  const isMaidenOver = () => {
    // Check if last 6 balls were all dots (simplified)
    const lastSixBalls = ballHistory.slice(0, 6);
    return lastSixBalls.length === 6 && lastSixBalls.every(ball => ball.outcome === 0);
  };

  const getRandomPlayer = (team, role) => {
    const players = matchConfig.teams[team].players.filter(p => 
      p.role.toLowerCase().includes(role.toLowerCase())
    );
    return players.length > 0 ? players[Math.floor(Math.random() * players.length)] : { name: 'Player X' };
  };

  const getRandomFieldingPosition = () => {
    const allPositions = Object.values(fieldingPositions).flat();
    return allPositions[Math.floor(Math.random() * allPositions.length)];
  };

  // Enhanced match controls
  const startMatch = async () => {
  if (
    !team1Players || team1Players.length < 1 ||
    !team2Players || team2Players.length < 1
  ) {
    showSnackbar(
      'Please add at least 1 player to each team before starting',
      'error'
    );
    return;
  }

  if (!backendOnline) {
    showSnackbar('Backend is offline. Cannot start match.', 'error');
    return;
  }

  try {
    setLoading(true);

    const newMatchData = {
      matchType: matchConfig.matchType.toUpperCase(),
      overs: matchConfig.totalOvers,
      venue: matchConfig.venue,
      matchLevel: matchConfig.matchLevel.toUpperCase(),
      team1Country: matchConfig.teams.teamA.country,
      team1State: matchConfig.teams.teamA.isInternational ? null: matchConfig.teams.teamA.state,
      team1IsInternational: matchConfig.teams.teamA.isInternational,
      team2Country: matchConfig.teams.teamB.country,
      team2State: matchConfig.teams.teamB.isInternational ? null: matchConfig.teams.teamB.state,
      team2IsInternational: matchConfig.teams.teamB.isInternational,
    };

    setMatchData(newMatchData);

    // ✅ CREATE MATCH IN DB
    console.log(newMatchData);
    
    const savedMatch = await cricketAPI.createMatch(newMatchData);
    setMatchId(savedMatch.data.id);

    const createdMatchId = savedMatch.data.id;

    if (!createdMatchId) {
      throw new Error('Match ID not returned from backend');
    }

    // ✅ STORE MATCH ID
    setMatchId(createdMatchId);
    console.log('✅ Match created with ID:', createdMatchId);

    // ✅ NOW START LOCALLY
    setMatchStatus('running');
    addMatchEvent('MATCH_STARTED', 'Match has started');
    addCommentary({
      description: 'The match begins! Exciting cricket ahead!',
    });

    initializeFieldingPositions();

    matchIntervalRef.current = setInterval(() => {
      setMatchTime(prev => prev + 1);
      if (matchMode === 'AUTO') {
        simulateBall();
      }
    }, matchSpeed);

    showSnackbar('Match started successfully', 'success');

  } catch (err) {
    console.error('❌ Failed to start match:', err);
    showSnackbar(err.message || 'Failed to start match', 'error');
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    if (matchMode === 'MANUAL' && matchIntervalRef.current) {
      console.log('Switching to MANUAL - stopping auto balls');
    }
  }, [matchMode]);

  //////////////////
  useEffect(() => {
    setOvers(`${currentOver}.${currentBall}`);
  }, [currentOver, currentBall]);

  const pauseMatch = () => {
    setMatchStatus('paused');
    if (matchIntervalRef.current) {
      clearInterval(matchIntervalRef.current);
      matchIntervalRef.current = null;
    }
    addMatchEvent('MATCH_PAUSED', 'Match paused');
    showSnackbar('Match paused', 'info');
  };

  const resumeMatch = () => {
    setMatchStatus('running');
    // matchIntervalRef.current = setInterval(() => {
    //   setMatchTime(prev => prev + 1);
    //   simulateBall();
    // }, matchSpeed);
    addMatchEvent('MATCH_RESUMED', 'Match resumed');
    showSnackbar('Match resumed', 'success');
  };

  const stopMatch = () => {
    setMatchStatus('stopped');
    if (matchIntervalRef.current) {
      clearInterval(matchIntervalRef.current);
      matchIntervalRef.current = null;  
    }
    addMatchEvent('MATCH_STOPPED', 'Match stopped');
    showSnackbar('Match stopped', 'warning');
  };

  const completeMatch = () => {
    setMatchStatus('completed');
    if (matchIntervalRef.current) {
      clearInterval(matchIntervalRef.current);
    }
    addMatchEvent('MATCH_COMPLETED', 'Match completed');
    addCommentary({ description: "That's the end of the match! What a game!" });
    updateTeamPerformance();
    showSnackbar('Match completed! Check the final results.', 'success');
  };

  // Initialize fielding positions for FieldPositions component
  const initializeFieldingPositions = () => {
    const positions = {};
    ['teamA', 'teamB'].forEach(team => {
      matchConfig.teams[team].players.forEach(player => {
        positions[player.id] = {
          player: player,
          position: player.fieldingPosition,
          team: team,
          circle: Math.random() > 0.5 ? 'inner' : 'outer',
          movements: []
        };
      });
    });
    setFieldingData(prev => ({ ...prev, currentPositions: positions }));
  };

  // Record fielding activity
  const recordFieldingActivity = (ballData) => {
    const fieldingTeam = selectedTeam === 'teamA' ? 'teamB' : 'teamA';
    const activity = {
      ...ballData,
      fielder: getRandomPlayer(fieldingTeam, 'Batsman'),
      team: fieldingTeam,
      timestamp: new Date().toLocaleTimeString()
    };

    setFieldingData(prev => ({
      ...prev,
      [fieldingTeam]: [activity, ...prev[fieldingTeam].slice(0, 49)]
    }));
  };

  // Update fielding positions dynamically
  const updateFieldingPositions = (ballData) => {
    setFieldingData(prev => {
      const newPositions = { ...prev.currentPositions };
      const fieldingTeam = selectedTeam === 'teamA' ? 'teamB' : 'teamA';
      
      // Randomly update some fielding positions
      Object.keys(newPositions).forEach(playerId => {
        if (newPositions[playerId].team === fieldingTeam && Math.random() > 0.7) {
          const newPosition = getRandomFieldingPosition();
          newPositions[playerId] = {
            ...newPositions[playerId],
            position: newPosition,
            circle: Math.random() > 0.5 ? 'inner' : 'outer',
            movements: [
              ...(newPositions[playerId].movements || []),
              {
                from: newPositions[playerId].position,
                to: newPosition,
                timestamp: new Date().toLocaleTimeString(),
                over: currentOver,
                ball: currentBall,
                player: newPositions[playerId].player
              }
            ]
          };
        }
      });

      return { ...prev, currentPositions: newPositions };
    });
  };

  // Handle fielding updates from FieldPositions component
  const handleFieldingUpdate = (updatedPositions) => {
    setFieldingData(prev => ({ 
      ...prev, 
      currentPositions: updatedPositions 
    }));
    addMatchEvent('FIELDING_UPDATE', 'Fielding positions updated manually');
  };

  const handleNewFieldingMovement = (movement) => {
    setFieldingMovements(prev => [...prev, movement]);
  };

  // Update match statistics
  const updateMatchStats = () => {
    console.log('UpdateMatchData');
    const currentTeam = matchConfig.teams[selectedTeam];
    const ballsBowled = currentOver * 6 + currentBall;
    const runRate = ballsBowled > 0 ? (currentTeam.score / ballsBowled) * 6 : 0;
    const projectedScore = runRate * matchConfig.totalOvers;

    setMatchStats(prev => ({
      ...prev,
      runRate: parseFloat(runRate.toFixed(2)),
      requiredRate: 0,
      projectedScore: Math.round(projectedScore),
      partnership: Math.floor(Math.random() * 50) + 10,
      lastWicket: currentTeam.score - Math.floor(Math.random() * 30),
    }));
  };

  // Update team performance in Teams.js data
  const updateTeamPerformance = () => {
    const performanceData = {
      teamA: {
        name: matchConfig.teams.teamA.name,
        country: matchConfig.teams.teamA.country,
        state: matchConfig.teams.teamA.state,
        matches: 1,
        wins: matchConfig.teams.teamA.score > matchConfig.teams.teamB.score ? 1 : 0,
        losses: matchConfig.teams.teamA.score < matchConfig.teams.teamB.score ? 1 : 0,
        score: matchConfig.teams.teamA.score,
        wickets: matchConfig.teams.teamA.wickets,
        overs: currentOver,
        players: matchConfig.teams.teamA.players
      },
      teamB: {
        name: matchConfig.teams.teamB.name,
        country: matchConfig.teams.teamB.country,
        state: matchConfig.teams.teamB.state,
        matches: 1,
        wins: matchConfig.teams.teamB.score > matchConfig.teams.teamA.score ? 1 : 0,
        losses: matchConfig.teams.teamB.score < matchConfig.teams.teamA.score ? 1 : 0,
        score: matchConfig.teams.teamB.score,
        wickets: matchConfig.teams.teamB.wickets,
        overs: currentOver,
        players: matchConfig.teams.teamB.players
      }
    };

    setTeamPerformance(performanceData);
    
    // In real app, you would save this to your database or context
    console.log('Team Performance Updated:', performanceData);
    localStorage.setItem('teamPerformance', JSON.stringify(performanceData));
  };

  // Add match event
  const addMatchEvent = (type, description, data = {}) => {
    const event = {
      type,
      description,
      data,
      timestamp: new Date().toLocaleTimeString(),
      over: currentOver,
      ball: currentBall
    };
    
    setMatchConfig(prev => ({
      ...prev,
      matchEvents: [event, ...prev.matchEvents.slice(0, 99)]
    }));
  };

  // Remove player from team
  const removePlayer = (team, playerId) => {
    const player = matchConfig.teams[team].players.find(p => p.id === playerId);
    setMatchConfig(prev => ({
      ...prev,
      teams: {
        ...prev.teams,
        [team]: {
          ...prev.teams[team],
          players: prev.teams[team].players.filter(p => p.id !== playerId),
        },
      },
    }));
    addMatchEvent('PLAYER_REMOVED', `Player ${player?.name} removed from ${matchConfig.teams[team].name}`);
  };

  useEffect(() => {
  if (!matchId) return;

  const loadBalls = async () => {
    try {
      const res = await cricketAPI.getBallByBallData(matchId);
      const balls = res.data || [];

      // rebuild inningsData from backend
      const grouped = balls.reduce((acc, ball) => {
        const inn = ball.innings;
        if (!acc[inn]) acc[inn] = [];
        acc[inn].push(ball);
        return acc;
      }, {});

      setInningsData(grouped);
      setCommentary(balls);

    } catch (err) {
      console.error("Failed to load ball-by-ball", err);
    }
  };

  loadBalls();
}, [matchId]);

  // Enhanced downloadReport function
 const downloadReport = async () => {
  try {
    if (!matchId) {
      alert("Match not created yet");
      return;
    }

    const response = await cricketAPI.generatePdfReport(matchId);

    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `match-report-${matchId}.pdf`;
    link.click();

    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Failed to download report", err);
  }
};

  // const downloadReport = async () => {
  //   try {
  //     if (backendOnline) {
  //       // In a real app, you would use the actual match ID from backend
  //       const matchId = 1; // This should come from your saved match
  //       await cricketAPI.downloadReport(matchId);
  //       addMatchEvent('REPORT_GENERATED', 'Match report downloaded from backend');
  //     } else {
  //       // Fallback to local report generation
  //       const report = {
  //         matchConfig,
  //         ballHistory,
  //         matchStats,
  //         fieldingData,
  //         teamPerformance,
  //         matchTime,
  //         currentOver,
  //         currentBall,
  //         matchStatus,
  //         generatedAt: new Date().toISOString(),
  //         summary: generateMatchSummary()
  //       };

  //       const dataStr = JSON.stringify(report, null, 2);
  //       const dataBlob = new Blob([dataStr], { type: 'application/json' });
  //       const url = URL.createObjectURL(dataBlob);
  //       const link = document.createElement('a');
  //       link.href = url;
  //       link.download = `cricket-match-report-${Date.now()}.json`;
  //       link.click();
  //       URL.revokeObjectURL(url);
        
  //       addMatchEvent('REPORT_GENERATED', 'Local match report downloaded');
  //     }
  //   } catch (err) {
  //     console.error('Failed to download report:', err);
  //     setError('Failed to download report: ' + err.message);
  //   }
  // };

  // Generate match summary
  const generateMatchSummary = () => {
    return {
      totalBalls: currentOver * 6 + currentBall,
      totalRuns: matchConfig.teams[selectedTeam].score,
      totalWickets: matchConfig.teams[selectedTeam].wickets,
      matchDuration: `${Math.floor(matchTime / 60)}:${(matchTime % 60).toString().padStart(2, '0')}`,
      averageRunRate: matchStats.runRate,
      boundaries: ballHistory.filter(ball => ball.outcome === 4 || ball.outcome === 6).length,
      wickets: ballHistory.filter(ball => ball.outcome === 'W').length
    };
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Open player dialog
  const openPlayerDialog = (team, player = null) => {
    setPlayerDialog({ open: true, team : team, player });
    if (player) {
      setNewPlayer({ 
        name: player.name, 
        role: player.role, 
        jersey: player.jerseyNumber || player.jersey,
        fieldingPosition: player.fieldingPosition || '',
        fromExisting: false,
        selectedPlayer: null,
        battingStyle: player.battingStyle || 'Right-handed',
        bowlingStyle: player.bowlingStyle || 'Right-arm medium',
        specialty: player.specialty || ''
      });
    } else {
      setNewPlayer({ 
        name: '', 
        role: 'Batsman', 
        jersey: '',
        fieldingPosition: '',
        fromExisting: false,
        selectedPlayer: null,
        battingStyle: 'Right-handed',
        bowlingStyle: 'Right-arm medium',
        specialty: ''
      });
    }
  };

  // Close player dialog
  const closePlayerDialog = () => {
    setPlayerDialog({ open: false, team: '', player: null });
    setNewPlayer({ 
      name: '', 
      role: 'Batsman', 
      jersey: '',
      fieldingPosition: '',
      fromExisting: false,
      selectedPlayer: null,
      battingStyle: 'Right-handed',
      bowlingStyle: 'Right-arm medium',
      specialty: ''
    });
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (matchIntervalRef.current) {
        clearInterval(matchIntervalRef.current);
      }
    };
  }, []);

  const displayedPlayers = selectedTeam === 'teamA' ? team1Players : team2Players;

  

///////////////////
const ballChip = activeInnings.balls;
const runsChip = activeInnings.runs;
const wicketsChip = activeInnings.wickets;

const oversChip = `${Math.floor(ballChip / 6)}.${ballChip % 6}`;
const runRateChip = ballChip > 0 ? ((runsChip *6) / ballChip).toFixed(2) : "0.00";

const MAX_BALLS = 120;
const projectedChip = ballChip > 0 ? Math.round((runsChip / ballChip) * MAX_BALLS) : 0;



  // UI Components
  const MatchConfiguration = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Match Configuration
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Match Type</InputLabel>
              <Select
                value={matchConfig.matchType}
                label="Match Type"
                onChange={(e) => setMatchConfig(prev => ({ ...prev, matchType: e.target.value }))}
              >
                {Object.keys(matchTypes).map(type => (
                  <MenuItem key={type} value={type}>
                    {type} - {matchTypes[type].description}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Match Level</InputLabel>
              <Select
                value={matchConfig.matchLevel}
                label="Match Level"
                onChange={(e) => setMatchConfig(prev => ({ ...prev, matchLevel: e.target.value }))}
              >
                <MenuItem value="international">International</MenuItem>
                <MenuItem value="domestic">Domestic</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Venue"
              value={matchConfig.venue}
              onChange={(e) => setMatchConfig(prev => ({ ...prev, venue: e.target.value }))}
              placeholder="Enter match venue"
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Total Overs: {matchConfig.totalOvers}
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={(currentOver / matchConfig.totalOvers) * 100} 
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Grid>
        </Grid>

        {/* Team Configuration */}
        <Typography variant="subtitle1" sx={{ mt: 3, mb: 2 }}>
          Team Configuration
        </Typography>
        <Grid container spacing={3}>
          {['teamA', 'teamB'].map(team => (
            <Grid item xs={12} md={6} key={team}>
              <Paper sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Flag sx={{ fontSize: 20 }} />
                  {matchConfig.teams[team].name}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    {matchConfig.matchType === 'T20' && matchConfig.matchLevel === 'domestic' ? (
                      <FormControl fullWidth>
                        <InputLabel>T20 Team</InputLabel>
                        <Select
                          value={matchConfig.teams[team].name}
                          label="T20 Team"
                          onChange={(e) => {
                            if (e.target.value === 'Other') {
                              setMatchConfig(prev => ({
                                ...prev,
                                customTeamName: '',
                                teams: {
                                  ...prev.teams,
                                  [team]: { ...prev.teams[team], name: '' }
                                }
                              }));
                            } else {
                              setMatchConfig(prev => ({
                                ...prev,
                                teams: {
                                  ...prev.teams,
                                  [team]: { ...prev.teams[team], name: e.target.value }
                                }
                              }));
                            }
                          }}
                        >
                          {t20Teams.map(teamName => (
                            <MenuItem key={teamName} value={teamName}>{teamName}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    ) : (
                      <TextField
                        fullWidth
                        label="Team Name"
                        value={matchConfig.teams[team].name}
                        onChange={(e) => setMatchConfig(prev => ({
                          ...prev,
                          teams: {
                            ...prev.teams,
                            [team]: { ...prev.teams[team], name: e.target.value }
                          }
                        }))}
                      />
                    )}
                    
                    {matchConfig.teams[team].name === '' && (
                      <TextField
                        fullWidth
                        label="Custom Team Name"
                        value={matchConfig.customTeamName}
                        onChange={(e) => {
                          setMatchConfig(prev => ({
                            ...prev,
                            customTeamName: e.target.value,
                            teams: {
                              ...prev.teams,
                              [team]: { ...prev.teams[team], name: e.target.value }
                            }
                          }));
                        }}
                        sx={{ mt: 2 }}
                      />
                    )}
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth>
                      <InputLabel>Country</InputLabel>
                      <Select
                        value={matchConfig.teams[team].country}
                        label="Country"
                        onChange={(e) => setMatchConfig(prev => ({
                          ...prev,
                          teams: {
                            ...prev.teams,
                            [team]: { ...prev.teams[team], country: e.target.value }
                          }
                        }))}
                      >
                        {countries.map(country => (
                          <MenuItem key={country} value={country}>
                            {country}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth disabled={matchConfig.matchLevel === 'international'}>
                      <InputLabel>State</InputLabel>
                      <Select
                        value={matchConfig.teams[team].state}
                        label="State"
                        onChange={(e) => setMatchConfig(prev => ({
                          ...prev,
                          teams: {
                            ...prev.teams,
                            [team]: { ...prev.teams[team], state: e.target.value }
                          }
                        }))}
                      >
                        <MenuItem value="">None</MenuItem>
                        {indianStates.map(state => (
                          <MenuItem key={state} value={state}>{state}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    {matchConfig.matchLevel === 'international' && (
                      <Typography variant="caption" color="text.secondary">
                        State selection disabled for international matches
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );

  const MatchControls = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              color="success"
              startIcon={<PlayArrow />}
              onClick={startMatch}
              disabled={matchStatus === 'running'}
            >
              Start Match
            </Button>
            <Button
              variant="outlined"
              color="warning"
              startIcon={<Pause />}
              onClick={pauseMatch}
              disabled={matchStatus !== 'running'}
            >
              Pause
            </Button>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<PlayArrow />}
              onClick={resumeMatch}
              disabled={matchStatus !== 'paused'}
            >
              Resume
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<Stop />}
              onClick={stopMatch}
            >
              Stop
            </Button>
            <Button
              variant="contained"
              color="secondary"
              startIcon={<EmojiEvents />}
              onClick={completeMatch}
              disabled={matchStatus !== 'running'}
            >
              Complete
            </Button>           
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
           
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={initializeMatch}
            >
              Reset
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={downloadReport}
            >
              Report
            </Button>
            <Button 
              onClick={loadBackendData} 
              startIcon={<Refresh />}
              size="small"
              disabled={checkingBackend}
            >
              Refresh Data
            </Button>
          </Box>
        </Box>

        <Box sx={{ mt: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <Chip
            label="1st Innings"
            color={currentInnings === 1 ? "primary" : "default"}
            variant={currentInnings === 1 ? "filled" : "outlined"}
            />
          <Chip
            label="2nd Innings"
            color={currentInnings === 2 ? "primary" : "default"}
            variant={currentInnings === 2 ? "filled" : "outlined"}/>          
          
          <Chip 
            label={`Status: ${matchStatus.toUpperCase()}`} 
            color={
              matchStatus === 'running' ? 'success' : 
              matchStatus === 'paused' ? 'warning' : 
              matchStatus === 'completed' ? 'primary' : 'default'
            } 
          />
          <Chip label={`Over: ${oversChip}`} variant="outlined" />
          <Chip label={`Score: ${runsChip}/${wicketsChip}`} variant="outlined" />
          <Chip label={`Run Rate: ${runRateChip}`} variant="outlined" />
          <Chip label={`Projected: ${projectedChip}`} variant="outlined" />
          <Button
              variant="outlined"
              color="primary"
              onClick={switchInnings}
              sx={{ml:1}}
             >
             Switch Innings
            </Button> 
        </Box>
      </CardContent>
    </Card>
  );

  const TeamManagement = () => (
    <Grid container spacing={3}>
      {['teamA', 'teamB'].map(team => (
        <Grid item xs={12} md={6} key={team}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Flag sx={{ fontSize: 20 }} />
                  <Typography variant="h6">
                    {matchConfig.teams[team].name}
                  </Typography>
                  {matchConfig.teams[team].state && (
                    <Chip label={matchConfig.teams[team].state} size="small" variant="outlined" />
                  )}
                  <Chip 
                    label={matchConfig.teams[team].isInternational ? 'International' : 'Domestic'} 
                    size="small" 
                    color={matchConfig.teams[team].isInternational ? 'primary' : 'secondary'}
                  />
                </Box>
                <Button
                  size="small"
                  startIcon={<Add />}
                  onClick={() => openPlayerDialog(team)}
                >
                  Add Player
                </Button>
              </Box>

              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Jersey</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Fielding</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody> 
                    {(team === 'teamA' ? team1Players : team2Players).map(player => (
                      <TableRow key={player.id}>
                        <TableCell>
                          <Chip label={player.jerseyNumber || player.jersey} size="small" />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 24, height: 24, fontSize: '0.8rem' }}>
                              {(player.firstName || '').split(' ').map(n => n[0]).join('')}
                            </Avatar>
                            {player.name}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={player.role} 
                            size="small" 
                            color="primary" 
                            variant="outlined" 
                          />
                        </TableCell>
                        <TableCell>
                          {player.fieldingPosition && (
                            <Chip 
                              label={player.fieldingPosition} 
                              size="small" 
                              color="secondary" 
                            />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <IconButton size="small" onClick={() => openPlayerDialog(team, player)}>
                            <Edit />
                          </IconButton>
                          <IconButton size="small" onClick={() => removePlayer(team, player.id)}>
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {(team === 'teamA' ? team1Players : team2Players).length === 0 && matchConfig.teams[team].players.length === 0 && (
                <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                  No players added yet
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const LiveScorecard = () => {

    const teamABalls = (inningsData[1] || []).filter(b => b.innings === 1);
    const teamBBalls = (inningsData[2] || []).filter(b => b.innings === 2);

    const summaryA = calculateScoreboard(teamABalls);
    const summaryB = calculateScoreboard(teamBBalls);


  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Live Scorecard
        </Typography>

        <Grid container spacing={3}>
          
          {/* Team A */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6">
                {matchConfig.teams.teamA.name}
              </Typography>

              <Typography variant="h4" color="primary">
                {summaryA.runs}/{summaryA.wickets}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Overs: {summaryA.overs ?? 0} {"."} {summaryA.legalBalls % 6} 
                {" | "}
                Run Rate: {
                  summaryA.legalBalls && summaryA.legalBalls > 0
                    ? ((summaryA.runs / summaryA.legalBalls) * 6).toFixed(2)
                    : "0.00"
                }
              </Typography>
            </Paper>
          </Grid>

          {/* Team B */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6">
                {matchConfig.teams.teamB.name}
              </Typography>

              <Typography variant="h4" color="primary">
                {summaryB.runs}/{summaryB.wickets}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Overs: {summaryB.overs ?? 0} {"."} {summaryB.legalBalls % 6} 
                {" | "}
                Run Rate: {
                  summaryB.legalBalls && summaryB.legalBalls > 0
                    ? ((summaryB.runs / summaryB.legalBalls) * 6).toFixed(2)
                    : "0.00"
                }
              </Typography>
            </Paper>
          </Grid>

        </Grid>
      </CardContent>
    </Card>
  );
};
  
  const getPlayerNameById = (playerId) => {
    if(!playerId) return "-";

    const allPlayers = [...team1Players, ...team2Players];
    const player = allPlayers.find(p => p.id === Number(playerId));

    return player ? `${player.firstName} ${player.lastName}`:'Unknown';
  };

  ///////////////
  const formatTime = (timestamp) => {
    if(!timestamp) return "-";

    return new Date(timestamp).toLocaleTimeString([],
      {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }
    );
  }


  const getBallResult = (ball) => {
  if (ball.isWicket) {
    return `WICKET${ball.wicketType ? ` (${ball.wicketType})` : ''}`;
  }

  if (ball.isExtra) {
    if (ball.extraType === 'NB') return `No Ball + ${ball.extraRuns || 0}`;
    if (ball.extraType === 'WD') return `Wide + ${ball.extraRuns || 0}`;
  }

  if (ball.runs === 0) return 'Dot ball';
  return `${ball.runs} run${ball.runs > 1 ? 's' : ''}`;
};

const displayOver = `${currentOver}.${currentBall === 6 ? 0 : currentBall}`;
const totalBalls = currentOver * 6 + currentBall;
const runRate = totalBalls > 0 ? ((score / totalBalls) * 6).toFixed(2) : 0;

const MAX_OVERS = matchConfig.matchType === 'T20' ? 20 : 50;
const projected = matchStats.runRate > 0 ? Math.round(matchStats.runRate * MAX_OVERS) : 0;


const deleteBall = async (ballId) => {
  console.log("DELETING BALL ID: ",ballId);
  try {
    await axios.delete(
      `http://localhost:8080/api/cricket/matches/deleteBall/${ballId}`
    );

    setInningsData(prev => ({
      ...prev, [viewInnings] : prev[viewInnings].filter(ball => ball.id !== ballId)
    }));

  } catch (error) {
    console.error("Delete failed", error);
    alert("Failed to delete ball");
  }};

const ballsToDisplay = (inningsData[viewInnings] || []).filter(ball => ball.innings === viewInnings);
console.log("BallsToDisplay ", ballsToDisplay);


const fieldingTeamKey = React.useMemo(() => {
  if (!matchData) return null;

  return currentInnings === 1
    ? matchData.team2Country
    : matchData.team1Country;
}, [matchData, currentInnings]);

const Balls = inningsData?.[currentInnings] || [];
const recentBalls = Balls.slice(-6);

console.log("BackendPlayer check: ", backendPlayers);

const playerMap = React.useMemo(() => {
  const map = {};
  (backendPlayers || []).forEach(player => {
    map[player.id] = player.displayName;
  });
  return map;
}, [backendPlayers]);

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      position: 'relative'
    }}>
      {/* Animated background elements */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%)',
          zIndex: 0,
          animation: 'pulse 15s ease-in-out infinite alternate'
        }}
      />
      
      <Box sx={{ position: 'relative', zIndex: 1, p: isMobile ? 1 : 3 }}>
        {/* Loading overlay */}
        {loading && (
          <Box sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}>
            <Box sx={{ textAlign: 'center', color: 'white' }}>
              <CircularProgress size={60} thickness={4} sx={{ color: 'white', mb: 2 }} />
              <Typography variant="h6" fontWeight="bold">
                Loading Match Data...
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Preparing your cricket experience
              </Typography>
            </Box>
          </Box>
        )}

        <BackendStatus />
        
        {error && (
          <Alert 
            severity="error" 
            onClose={() => setError(null)}
            sx={{ mb: 2 }}
            action={
              <Button color="inherit" size="small" onClick={loadBackendData}>
                RETRY
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Enhanced Header */}
        <Box sx={{ 
          textAlign: 'center', 
          mb: 4,
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          borderRadius: 4,
          p: 3,
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          <SportsCricket sx={{ fontSize: 48, color: 'white', mb: 2 }} />
          <Typography 
            variant="h3" 
            fontWeight="bold" 
            color="white"
            sx={{ 
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              mb: 1
            }}
          >
            Cricket Match Manager
          </Typography>
          <Typography 
            variant="h6" 
            color="white"
            sx={{ 
              opacity: 0.9,
              textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
            }}
          >
            Advanced match simulation with real-time analytics and AI-powered insights
          </Typography>
        </Box>

        {/* Quick Actions Speed Dial */}
        <SpeedDial
          ariaLabel="Match quick actions"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          icon={<SpeedDialIcon />}
        >
          <SpeedDialAction
            icon={<Save />}
            tooltipTitle="Save Match"
            onClick={saveMatchState}
          />
          <SpeedDialAction
            icon={<Share />}
            tooltipTitle="Share Match"
            onClick={() => showSnackbar('Match sharing feature coming soon!', 'info')}
          />
          <SpeedDialAction
            icon={<Settings />}
            tooltipTitle="Settings"
            onClick={() => setAdvancedMode(!advancedMode)}
          />
          <SpeedDialAction
            icon={<Analytics />}
            tooltipTitle="Analytics"
            onClick={() => setActiveTab(5)}
          />
        </SpeedDial>

        {/* Main Content Area */}
        <Paper 
          elevation={24} 
          sx={{ 
            borderRadius: 4,
            overflow: 'hidden',
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <MatchConfiguration />
          <MatchControls />

          <Paper sx={{ width: '100%', mb: 3 }}>
            <Tabs value={activeTab} onChange={handleTabChange}>
              <Tab label="Team Management" />
              <Tab label="Live Scorecard" />
              <Tab label="Field Positions" />
              <Tab label="Match Simulation" />
              <Tab label="Ball-by-Ball" />
              <Tab label="Match Events" />
              <Tab label="Commentary" />
            </Tabs>
          </Paper>

          {activeTab === 0 && <TeamManagement />}
          {activeTab === 1 && <LiveScorecard />}
          {activeTab === 2 && (
            <FieldPositions
              matchData={{
                currentOver: currentOver,
                isLive: matchStatus === 'running',
                totalOvers: matchConfig.totalOvers,
                matchType: matchConfig.matchType,
                teams: [team1, team2],
              }}
              fieldingTeamKey={fieldingTeamKey} 
              currentInnings={currentInnings}
              players={currentInnings === 1 ? team2Players : team1Players}
              fieldingPositions={liveFieldingPositions}
              liveFieldingData={fieldingData}
              isMatchLive={matchStatus === 'running'}
              currentDelivery={currentDelivery}
              onNewMovement={(movement) => setFieldingMovements(prev => [...prev, movement])}
              fieldingMovements={fieldingMovements}
              overBall={`${currentOver}.${currentBall}`}
              onPositionUpdate={handlePositionChange}
              onFieldingUpdate={handleFieldingUpdate}
              handlePositionUpdate={handlePositionUpdate}
              recentBalls={recentBalls}
              trejactoryCacheRef={trejactoryCacheRef}
              pitchCacheRef={pitchCacheRef}
            />
          )}
          {activeTab === 3 &&  <EnhancedCricketSimulation enabled={true}
          onBack={() => setActiveTab(0)} />}
          {activeTab === 4 && (
              <Card>
                <CardContent>

                  <Typography variant="h6" gutterBottom>
                    Ball-by-Ball Commentary
                  </Typography>

                  <Tabs
                    value={viewInnings}
                    onChange={(_, val) => setViewInnings(val)}
                    textColor='primary'
                    indicatorColor='primary'
                    sx={{mb : 2}}>
                      <Tab label = "1st Innings" value={1}/>
                      <Tab label = "2nd Innings" value={2}/>
                    </Tabs>

                    <Typography variant = "subtitle1" sx={{ mb:2 }}>
                      {currentInnings === 1 ? "1st Innings" : "2nd Innings"} - Batting:&nbsp;
                      <strong>
                        {innings?.[viewInnings]?.teamKey === 'teamA' ? team1?.name : team2?.name}
                      </strong>
                    </Typography>

                  {/* MODE SWITCH */}
                  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Button
                      variant={matchMode === 'MANUAL' ? 'contained' : 'outlined'}
                      onClick={() => setMatchMode('MANUAL')}
                    >
                      Manual
                    </Button>

                    <Button
                      variant={matchMode === 'AUTO' ? 'contained' : 'outlined'}
                      onClick={() => setMatchMode('AUTO')}
                    >
                      Auto
                    </Button>
                  </Box>

                  {/* MANUAL ENTRY CONTROLS */}
                  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Select
                      size="small"
                      value={manualBall.batsman ?? ''}
                      displayEmpty
                      disabled={matchMode !== 'MANUAL'}
                      onChange={(e) =>
                        setManualBall({ ...manualBall, batsman: e.target.value })
                      }
                    >
                      <MenuItem value="">Select Batsman</MenuItem>
                      {battingTeam.map(p => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.firstName} {p.lastName}
                        </MenuItem>
                      ))}
                    </Select>

                    <Select
                      size="small"
                      value={manualBall.bowler ?? ''}
                      displayEmpty
                      disabled={matchMode !== 'MANUAL'}
                      onChange={(e) =>
                        setManualBall({ ...manualBall, bowler: e.target.value })
                      }
                    >
                      <MenuItem value="">Select Bowler</MenuItem>
                      {bowlingTeam.map(p => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.firstName} {p.lastName}
                        </MenuItem>
                      ))}
                    </Select>

                    <Select
                      size="small"
                      value={manualBall.outcome ?? ''}
                      disabled={matchMode !== 'MANUAL'}
                      onChange={(e) =>
                        setManualBall({ ...manualBall, outcome: e.target.value, commentary: "" })
                      }
                    >
                      <MenuItem value="">Outcome</MenuItem>
                      {[0, 1, 2, 3, 4, 6, 'W', 'WD', 'NB'].map(o => (
                        <MenuItem key={o} value={o}>{o}</MenuItem>
                      ))}
                    </Select>

                    <Button
                      variant="contained"
                      disabled={matchMode !== 'MANUAL' || !manualBall.batsman || !manualBall.bowler || manualBall.outcome === ''}
                      onClick={() => {
                      if(editingBallId){
                        handleSaveEdit();
                      }
                      else{
                        console.log("ADDING MANUAL BALL CALLED");
                        addManualBall();
                      }
                    }}
                    >
                      {editingBallId ? "SAVE CHANGES" : "ADD BALL"}
                    </Button>
                  </Box>

                  {/* BALL HISTORY TABLE */}
                  <TableContainer sx={{ maxHeight: 400 }}>
                    <Table sx={{tableLayout: "fixed"}} size="small">
                      <colgroup>
                        <col style={{ width: "80px" }} />
                        <col style={{ width: "160px" }} />  
                        <col style={{ width: "160px" }} /> 
                        <col style={{ width: "80px" }} />   
                        <col style={{ width: "120px" }} />  
                        <col style={{ width: "140px" }} /> 
                      </colgroup>
                      <TableHead>
                        <TableRow>
                          <TableCell align="center" sx={{ width: 80 }}>Over</TableCell>
                          <TableCell align="center" sx={{ width: 180 }}>Batsman</TableCell>
                          <TableCell align="center" sx={{ width: 180 }}>Bowler</TableCell>
                          <TableCell align="center" sx={{ width: 100 }}>Result</TableCell>
                          <TableCell align="center" sx={{ width: 140 }}>Time</TableCell>
                          <TableCell align="center" sx={{ width: 140 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {ballsToDisplay.length > 0 ? (
                          ballsToDisplay.map((ball) => (
                            <TableRow key={ball.id}>
                              <TableCell align="center" sx={{ width: 80 }}>
                                {ball.over}.{ball.ball}
                              </TableCell>

                              <TableCell align="center" sx={{ width: 180 }}>
                                {getPlayerNameById(ball.batsmanId) || "-"}
                              </TableCell>

                              <TableCell align="center" sx={{ width: 180 }}>
                                {getPlayerNameById(ball.bowlerId) || "-"}
                              </TableCell>

                              <TableCell align="center" sx={{ width: 100 }}>
                                {ball.isWicket ? "W" : ball.isExtra ? ball.extraType === "NO_BALL" ? "NB" : ball.extraType === "WIDE" ? "WD" : ball.runs : ball.runs}
                              </TableCell>

                              <TableCell align="center" sx={{ width: 140 }}>
                                {formatTime(ball.timestamp)}
                              </TableCell>

                              <TableCell align="center" sx={{ width: 140 }}>
                                <Button
                                  size="small"
                                  onClick={() => {
                                    setEditingBallId(ball.id);

                                    setManualBall({
                                      batsman: ball.batsmanId,
                                      bowler: ball.bowlerId,
                                      outcome: ball.isWicket ? "W" : ball.runs,
                                      commentary: ball.commentary ?? ""
                                    });
                                  }}
                                >
                                  EDIT
                                </Button>
                               
                                <Button size="small" color="error" onClick={() => deleteBall(ball.id)}>
                                  DELETE
                                  </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ opacity: 0.6 }}>
                              No commentary yet
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>

                </CardContent>
              </Card>
            )}
          {activeTab === 5 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Match Events
                </Typography>
                <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {matchConfig.matchEvents.map((event, index) => (
                    <Box key={index} sx={{ mb: 1, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="body2">
                        <strong>{event.timestamp}</strong> - {event.description}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Over {event.over}.{event.ball} | {event.type}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
          {activeTab === 6 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Live Commentary
                </Typography>

                <Box sx={{ maxHeight: 400, overflowY: "auto" }}>
                  {commentary.length === 0 ? (
                    <Typography color="text.secondary">
                      No commentary yet.
                    </Typography>
                  ) : (

                    Balls.map((ball, index) => (
                      <Box key={index}>
                        <Typography variant="body2" fontWeight="bold">
                          {ball.over}.{ball.ball} —{" "}
                          {playerMap[ball.batsmanId]} vs{" "}
                          {playerMap[ball.bowlerId]}
                        </Typography>

                        <Typography variant="body1">
                          {ball.commentary}
                        </Typography>

                        <Typography variant="caption">
                          {ball.timestamp
                            ? new Date(ball.timestamp).toLocaleTimeString()
                            : ""}
                        </Typography>
                      </Box>
                    ))
                  )}
                </Box>
              </CardContent>
            </Card>
          )}
        </Paper>

        {/* Enhanced Add Player Dialog */}
        <Dialog open={playerDialog.open} onClose={closePlayerDialog} maxWidth="md" fullWidth>
          <DialogTitle>
            {playerDialog.player ? 'Edit Player' : 'Add Player'} - {matchConfig.teams[playerDialog.team]?.name}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mb: 2 }}>
              <FormLabel component="legend">Player Source</FormLabel>
              <RadioGroup
                row
                value={newPlayer.fromExisting}
                onChange={(e) => setNewPlayer(prev => ({ 
                  ...prev, 
                  fromExisting: e.target.value === 'true',
                  selectedPlayer: e.target.value === 'true' ? prev.selectedPlayer : null,
                  name: e.target.value === 'true' ? '' : prev.name
                }))}
              >
                <FormControlLabel value={false} control={<Radio />} label="Add New Player" />
                <FormControlLabel value={true} control={<Radio />} label="Select from Existing Players" />
              </RadioGroup>
            </Box>

            {newPlayer.fromExisting ? (
              <Box>
                <Autocomplete
                  options={filterExistingPlayers}
                  getOptionLabel={(option) => `${option.firstName} - ${option.role} (${option.team || option.country})`}
                  value={newPlayer.selectedPlayer}
                  onChange={(event, newValue) => setNewPlayer(prev => ({ 
                    ...prev, 
                    selectedPlayer: newValue,
                    name: newValue ? `${newValue.firstName} ${newValue.lastName}`:'',
                    role: newValue ? '${newValue.role}':''
                  }))}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Player"
                      placeholder="Search players..."
                    />
                  )}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="Jersey Number"
                  value={newPlayer.jersey}
                  onChange={(e) => setNewPlayer(prev => ({ ...prev, jersey: e.target.value }))}
                  sx={{ mb: 2 }}
                />
              </Box>
            ) : (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Player Name"
                    value={newPlayer.firstName}
                    onChange={(e) => setNewPlayer(prev => ({ ...prev, name: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Jersey Number"
                    value={newPlayer.jersey}
                    onChange={(e) => setNewPlayer(prev => ({ ...prev, jersey: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Role</InputLabel>
                    <Select
                      value={newPlayer.role}
                      label="Role"
                      onChange={(e) => setNewPlayer(prev => ({ ...prev, role: e.target.value }))}
                    >
                      {playerRoles.map(role => (
                        <MenuItem key={role} value={role}>{role}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Batting Style</InputLabel>
                    <Select
                      value={newPlayer.battingStyle}
                      label="Batting Style"
                      onChange={(e) => setNewPlayer(prev => ({ ...prev, battingStyle: e.target.value }))}
                    >
                      {battingStyles.map(style => (
                        <MenuItem key={style} value={style}>{style}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Bowling Style</InputLabel>
                    <Select
                      value={newPlayer.bowlingStyle}
                      label="Bowling Style"
                      onChange={(e) => setNewPlayer(prev => ({ ...prev, bowlingStyle: e.target.value }))}
                    >
                      {bowlingStyles.map(style => (
                        <MenuItem key={style} value={style}>{style}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Specialty</InputLabel>
                    <Select
                      value={newPlayer.specialty}
                      label="Specialty"
                      onChange={(e) => setNewPlayer(prev => ({ ...prev, specialty: e.target.value }))}
                    >
                      <MenuItem value="">None</MenuItem>
                      {playerSpecialties.map(specialty => (
                        <MenuItem key={specialty} value={specialty}>{specialty}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            )}

            <Grid item xs={12} sx={{ mt: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Fielding Position</InputLabel>
                <Select
                  value={newPlayer.fieldingPosition}
                  label="Fielding Position"
                  onChange={(e) => setNewPlayer(prev => ({ ...prev, fieldingPosition: e.target.value }))}
                >
                  <MenuItem value="">None</MenuItem>
                  {Object.values(FIELD_POSITION_CATEGORIES).flat().map(position => (
                    <MenuItem key={position} value={position}>{position}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={closePlayerDialog}>Cancel</Button>
            <Button onClick={addPlayer} variant="contained">
              {playerDialog.player ? 'Update' : 'Add'} Player
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          TransitionComponent={Grow}
        >
          <Alert 
            severity={snackbar.severity} 
            variant="filled"
            sx={{ 
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>

      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 0.6; }
          100% { opacity: 1; }
        }
      `}</style>
    </Box>
  );
};

export default MatchManagement;