import axios from 'axios';

// API Configuration
const API_BASE_URL = 'http://localhost:8080/api/cricket';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token if needed
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Endpoints

export const getTeamById = (id) => api.get(`/teams/${id}`);

export const cricketAPI = {
  // Health check
  healthCheck: () => api.get('/health'),
  
  // Live  matches endpoints
  getLiveMatches: () => api.get("/matches/live"),
  getCompletedMatches: () => api.get("/matches/completed"),

  addMatch: (match) => api.post('/matches',match),
  updateMatch:(id,match) => api.put(`/matches/${id}`,match),

  // Player endpoints
  getPlayers: (params = {}) => api.get('/players', { params }),
  getPlayer: (id) => api.get(`/players/${id}`),
  createPlayer: (player) => api.post('/players', player),
  updatePlayer: (id, player) => api.put(`/players/${id}`, player),
  deletePlayer: (id) => api.delete(`/players/${id}`),
  checkDisplayName: (displayName) => api.get('/players/check-display-name', { params: { displayName } }),
  getPlayerCountries: () => api.get('/players/countries'),
  getPlayerRoles: () => api.get('/players/roles'),
  searchPlayers: (params) => api.get('/players/search', { params }),

  // Team endpoints
  getTeams: () => api.get('/teams'),
  getTeam: (id) => api.get(`/teams/${id}`),
  createTeam: (team) => api.post('/teams', team),
  updateTeam: (id, team) => api.put(`/teams/${id}`, team),
  deleteTeam: (id) => api.delete(`/teams/${id}`),
  getTeamPlayers: (id) => api.get(`/teams/${id}/players`),
  addPlayerToTeam: (teamId, player) => api.post(`/teams/${teamId}/players`, player),
  updateTeamPlayer: (teamId, playerId, player) => api.put(`/teams/${teamId}/players/${playerId}`, player),
  removePlayerFromTeam: (teamId, playerId) => api.delete(`/teams/${teamId}/players/${playerId}`),
  getTeamsWithPlayers: () => api.get('/teams/with-players'),
  searchTeams: (query) => api.get('/teams/search', { params: { query } }),

  // Match endpoints
  getLiveMatches: () => api.get('/matches/live'),
  getMatches: () => api.get('/matches'),
  getMatch: (id) => api.get(`/matches/${id}`),
  createMatch: (match) => api.post('/matches', match),
  updateMatch: (id, match) => api.put(`/matches/${id}`, match),
  deleteMatch: (id) => api.delete(`/matches/${id}`),
  getLiveMatches: () => api.get('/matches/live'),
  getCompletedMatches: () => api.get('/matches/completed'),
  getMatchesByTeam: (teamName) => api.get(`/matches/team/${teamName}`),
  startMatch: (matchId, tossWinnerId, tossDecision) =>
    api.post(`/matches/${matchId}/start`, null, { params: { tossWinnerId, tossDecision } }),
  completeMatch: (matchId) => api.post(`/matches/${matchId}/complete`),

  // Ball-by-ball endpoints
  getMatchCommentary: (matchId) => api.get(`/matches/${matchId}/commentary`),
  addBall: (matchId, ball) => api.post(`/matches/${matchId}/ball`, ball),
  getBallByBallData: (matchId) => api.get(`/matches/${matchId}/balls`),
  deleteBall: (ballId) => api.delete(`/matches/deleteBall/${ballId}`),
  editBall: (matchId, ballId, payload) => api.put(`/matches/${matchId}/balls/${ballId}`, payload),
  switchInnings: (matchId) => api.post(`/matches/${matchId}/switch-innings`),

  // Analysis endpoints
  getMatchScorecard: (matchId) => api.get(`/matches/${matchId}/scorecard`),
  getPartnershipAnalysis: (matchId) => api.get(`/matches/${matchId}/partnerships`),
  getRunRateAnalysis: (matchId) => api.get(`/matches/${matchId}/runrate`),
  getPlayerPerformance: (matchId, playerId) => api.get(`/matches/${matchId}/players/${playerId}/performance`),
  getFieldRecommendations: (over) => api.get(`analysis/recommendations`, { params: { over } }),
  getBowlingSummary: (matchId) => api.get(`/matches/${matchId}/bowler-summary`),

  // Report endpoints
  generatePdfReport: (matchId) => api.get(`/matches/${matchId}/report/pdf`, { responseType: 'blob' }),
  generateExcelReport: (matchId) => api.get(`/matches/${matchId}/report/excel`, { responseType: 'blob' }),
  generateCsvReport: (matchId) => api.get(`/matches/${matchId}/report/csv`, { responseType: 'blob' }),

  // Field position endpoints
  calculateFieldPosition: (request) => api.post('/field-position', request),
  calculateFieldPositionMovement: (movement) => api.post('/field-position/movement', movement),
  analyzeFieldingScenario: (scenario) => api.post('/fielding-scenario', scenario),

  // Ball delivery endpoint
  processBallDelivery: (delivery) => api.post('/ball-delivery', delivery),
};

export default api;
