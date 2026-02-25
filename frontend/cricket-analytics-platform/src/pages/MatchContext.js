import { createContext, useContext, useState, useEffect } from "react";

const MatchContext = createContext();

export const MatchProvider = ({ children }) => {
  const [matchId, setMatchId] = useState(null);
  const [matchData, setMatchData] = useState(null);
  const [backendPlayers, setBackendPlayers] = useState([]);
  const [backendOnline, setBackendOnline] = useState(true);
  const [connectionRetries, setConnectionRetries] = useState(0);
  const [hasLoadedBackend, setHasLoadedBackend] = useState(false);
  const [matchStatus, setMatchStatus] = useState('stopped');
  const [currentOver, setCurrentOver] = useState(0);
  const [currentBall, setCurrentBall] = useState(0);
  const [score, setScore] = useState({ runs: 0, wickets: 0 });
  const [team1Players, setTeam1Players] = useState([]);
  const [team2Players, setTeam2Players] = useState([]);
  const [balls, setBalls] = useState([]);
  const [currentInnings, setCurrentInnings] = useState(1);
  const [viewInnings, setViewInnings] = useState(1);
  const [battingOrder, setBattingOrder] = useState({
      teamA: [],
      teamB: []
    });
  
    const [bowlingOrder, setBowlingOrder] = useState({
      teamA: [],
      teamB: []
    });
  
    const [manualBall, setManualBall] = useState({
      batsman: '',
      bowler: '',
      outcome: 0,
      description: '',
    });

  const loadBackendData = async () => {

    if (hasLoadedBackend) return;

    try {
      const healthRes = await fetch("http://localhost:8080/api/cricket/health");
      const health = await healthRes.json();

      if (health?.status === "OK") {
        setBackendOnline(true);

        const playersRes = await fetch("http://localhost:8080/api/cricket/players");
        const players = await playersRes.json();

        setBackendPlayers(players || []);
        setHasLoadedBackend(true);
      } else {
        setBackendOnline(false);
      }

    } catch (err) {
      console.error("Backend load failed:", err);
      setBackendOnline(false);
    }
  };

  // ✅ LOAD ONCE
  useEffect(() => {
    loadBackendData();
  }, []);


  return (
    <MatchContext.Provider
      value={{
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

      }}
    >
      {children}
    </MatchContext.Provider>
  );
};

export const useMatch = () => useContext(MatchContext);