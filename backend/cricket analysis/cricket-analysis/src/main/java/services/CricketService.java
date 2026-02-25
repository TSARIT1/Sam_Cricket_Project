package services;

import Interface.BowlingAggregation;
import entity.*;
import dto.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.client.support.InterceptingHttpAccessor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import repository.BallByBallRepository;
import repository.CricketMatchRepository;
import repository.PlayerRepository;
import repository.TeamRepository;

import java.time.LocalDateTime;
import java.util.*;

@Service
@Transactional
public class CricketService {

    @Autowired
    private CricketMatchRepository matchRepository;

    @Autowired
    private PlayerRepository playerRepository;

    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private BallByBallRepository ballByBallRepository;

    @PersistenceContext
    private EntityManager entityManager;

    private boolean inningsSwtich = false;

    // Start match with validation
//    @Transactional
//    public CricketMatch createMatch(CricketMatchDTO req){
//        Team team1= teamRepository.findByName(req.getTeam1Country())
//                .orElseThrow(()->new RuntimeException("Team1 not found"));
//
//        Team team2=teamRepository.findByName(req.getTeam2Country())
//                .orElseThrow(()->new RuntimeException("Team2 not found"));
//
//        CricketMatch match = new CricketMatch();
//
//        match.setTeam1(team1);
//        match.setTeam2(team2);
//        match.setTeam1Country(team1.getName());
//        match.setTeam2Country(team2.getName());
//        match.setScore1(req.getScore1());
//        match.setScore2(req.getScore2());
//        match.setOvers1(req.getOvers1());
//        match.setOvers2(req.getOvers2());
//        match.setPrediction(req.getPrediction());
//        match.setStatus(req.getMatchStatus());
//        match.setMatchType(req.getMatchType());
//
//        System.out.println("Match status: "+req.getMatchStatus());
//
//        if(req.getMatchStatus().equalsIgnoreCase("completed")) {
//            String arr1[] = match.getScore1().split("/");
//            String arr2[] = match.getScore2().split("/");
//
//            match.setTeam1Score(Integer.parseInt(arr1[0]));
//            match.setTeam1Wickets(Integer.parseInt(arr1[1]));
//            match.setTeam1Overs(req.getOvers1());
//
//            match.setTeam2Score(Integer.parseInt(arr2[0]));
//            match.setTeam2Wickets(Integer.parseInt(arr2[1]));
//            match.setTeam2Overs(req.getOvers2());
//
//            completeMatch(match);
//        }
//        return matchRepository.save(match);
//    }

    private void handleSimulationMatch(CricketMatchDTO dto, CricketMatch match) {

        match.setMatchType(dto.getMatchType());
        match.setOvers(dto.getOvers());
        match.setMatchLevel(dto.getMatchLevel());
        match.setVenue(dto.getVenue());

        match.setTeam1Country(dto.getTeam1Country());
        match.setTeam2Country(dto.getTeam2Country());

        match.setTeam1State(dto.isTeam1IsInternational() ? null : dto.getTeam1State());
        match.setTeam2State(dto.isTeam2IsInternational() ? null : dto.getTeam2State());

        match.setMatchStatus("SCHEDULED");
    }

    private void handleManualMatch(CricketMatchDTO dto, CricketMatch match) {

        match.setScore1(dto.getScore1());
        match.setScore2(dto.getScore2());
        match.setOvers1(dto.getOvers1());
        match.setOvers2(dto.getOvers2());
        match.setPrediction(dto.getPrediction());

        match.setMatchStatus(
                dto.getMatchStatus() != null ? dto.getMatchStatus() : "DRAFT"
        );
    }

    @Transactional
    public CricketMatch createMatch(CricketMatchDTO dto) {

        CricketMatch match = new CricketMatch();
        Team teamA = teamRepository.findByName(dto.getTeam1Country())
                .orElseThrow(()-> new RuntimeException("TeamA not found"));

        Team teamB = teamRepository.findByName(dto.getTeam2Country())
                .orElseThrow(()-> new RuntimeException("TeamB not found"));

        match.setTeam1(teamA);
        match.setTeam2(teamB);

        match.setBattingTeam(teamA.getName());
        match.setFieldingTeam(teamB.getName());

        if(match.getTeam1() == null || match.getTeam2() == null){
            throw new RuntimeException("Match must have both teams initailized");
        }

        boolean isSimulationMatch = dto.getVenue() != null && dto.getOvers() != 0;
        boolean isManualMatch = dto.getScore1() != null || dto.getScore2() != null;

        if (isSimulationMatch) {
            handleSimulationMatch(dto, match);
        }
        else if (isManualMatch) {
            handleManualMatch(dto, match);
        }
        else {
            throw new IllegalArgumentException("Invalid match payload");
        }

        return matchRepository.save(match);
    }

    @Transactional
    public CricketMatch startMatch(Long matchId, Long tossWinnerId, String tossDecision) {
        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found with ID: " + matchId));

        Team tossWinner = teamRepository.findById(tossWinnerId)
                .orElseThrow(() -> new RuntimeException("Toss winner team not found with ID: " + tossWinnerId));

        if (tossDecision == null) {
            throw new RuntimeException("Toss decision cannot be null");
        }

        tossDecision = tossDecision.toUpperCase(Locale.ROOT);

        if (!"BAT".equals(tossDecision) && !"FIELD".equals(tossDecision)) {
            throw new RuntimeException("Invalid toss decision. Must be 'BAT' or 'FIELD'");
        }

        if (!"SCHEDULED".equals(match.getMatchStatus()) && !"TOSS".equals(match.getMatchStatus())) {
            throw new RuntimeException("Match cannot be started. Current status: " + match.getMatchStatus());
        }

        if (match.getTeam1() == null || match.getTeam2() == null) {
            throw new RuntimeException("Both teams must be set before starting match");
        }

        match.setMatchStatus("LIVE");
        match.setCurrentInnings(1);
        match.setCurrentOver(0);
        match.setCurrentBall(0);
        match.setTeam1Score(0);
        match.setTeam1Wickets(0);
        match.setTeam1Overs(0.0);
        match.setTeam2Score(0);
        match.setTeam2Wickets(0);
        match.setTeam2Overs(0.0);
        match.setTossWinner(tossWinner);
        match.setTossDecision(tossDecision);

        if ("BAT".equals(tossDecision)) {
            match.setBattingTeam(tossWinner.getName());
            Team opp = getOppositeTeam(match, tossWinner);
            if (opp != null) match.setFieldingTeam(opp.getName());
        } else {
            match.setFieldingTeam(tossWinner.getName());
            Team opp = getOppositeTeam(match, tossWinner);
            if (opp != null) match.setBattingTeam(opp.getName());
        }

        return matchRepository.save(match);
    }

    // Add a ball delivery
    @Transactional
    public BallByBall addBall(Long matchId, BallDeliveryRequest delivery) {
        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found with ID: " + matchId));

        int currentBall = match.getCurrentBall();
        int currentOver = match.getCurrentOver();

        int newBall = currentBall + 1;
        int newOver = currentOver;

        if(newBall > 6){
            newBall = 1;
            newOver++;
        }

        delivery.setBall(newBall);
        delivery.setOver(newOver);
        delivery.setInnings(match.getCurrentInnings());

        validateBallDeliveryRequest(delivery);

        // Use a matchId-based exists check to avoid needing the entity instance here
//        boolean exists = ballByBallRepository.existsByMatchIdAndInningsAndOverAndBall(
//                matchId, delivery.getInnings(), delivery.getOver(), delivery.getBall());
//        if (exists) {
//            throw new RuntimeException("Ball already exists for match " + matchId +
//                    ", innings " + delivery.getInnings() + ", over " + delivery.getOver() +
//                    ", ball " + delivery.getBall());
//        }

        match.setMatchStatus("LIVE");

        if (!"LIVE".equals(match.getMatchStatus())
                && !"INNINGS1".equals(match.getMatchStatus())
                && !"INNINGS2".equals(match.getMatchStatus())
                && !"INNINGS_BREAK".equals(match.getMatchStatus())) {
            throw new RuntimeException("Match is not in playable status. Current status: " + match.getMatchStatus());
        }

        Player bowler = playerRepository.findById(delivery.getBowlerId())
                .orElseThrow(() -> new RuntimeException("Bowler not found with ID: " + delivery.getBowlerId()));

        Player batsman = playerRepository.findById(delivery.getBatsmanId())
                .orElseThrow(() -> new RuntimeException("Batsman not found with ID: " + delivery.getBatsmanId()));

        validatePlayerRoles(bowler, batsman);

        if (!Objects.equals(delivery.getInnings(), match.getCurrentInnings())) {
            throw new RuntimeException("Invalid innings. Current innings: " + match.getCurrentInnings());
        }

        // Validate over/ball progression
        if (delivery.getOver() < match.getCurrentOver() ||
                (Objects.equals(delivery.getOver(), match.getCurrentOver()) && delivery.getBall() <= match.getCurrentBall())) {
            throw new RuntimeException("Invalid ball progression. Current: " + match.getCurrentOver() + "." + match.getCurrentBall() +
                    ", Received: " + delivery.getOver() + "." + delivery.getBall());
        }

        if(!Boolean.TRUE.equals(delivery.getIsExtra())){
            match.setCurrentBall(newBall);
            match.setCurrentOver(newOver);
        }

//        if (!Boolean.TRUE.equals(delivery.getIsExtra())) {
//
//            if (delivery.getBall() == 6) {
//                match.setCurrentOver(match.getCurrentOver() + 1);
//                match.setCurrentBall(0);
//            } else {
//                match.setCurrentBall(delivery.getBall());
//            }
//        }

//        match.setCurrentOver(delivery.getOver());
//        match.setCurrentBall(delivery.getBall());

        BallByBall ball = new BallByBall();
        ball.setMatch(match);
        ball.setInnings(delivery.getInnings());
        ball.setOver(delivery.getOver());
        ball.setBall(delivery.getBall());
        ball.setBowler(bowler);
        ball.setBatsman(batsman);
        ball.setRuns(delivery.getRuns());
        ball.setIsWicket(delivery.getIsWicket());
        ball.setWicketType(delivery.getWicketType());
        ball.setIsExtra(delivery.getIsExtra());
        ball.setExtraType(delivery.getExtraType());
        ball.setExtraRuns(delivery.getExtraRuns());

        if (delivery.getFielderId() != null) {
            Player fielder = playerRepository.findById(delivery.getFielderId())
                    .orElseThrow(() -> new RuntimeException("Fielder not found with ID: " + delivery.getFielderId()));
            ball.setFielder(fielder);
        }

        ball.setCommentary(generateCommentary(delivery));
        ball.setTimestamp(LocalDateTime.now());

        try {
            BallByBall savedBall = ballByBallRepository.save(ball);
            updateMatchStatistics(match, delivery);
            checkMatchProgress(match, delivery);
            matchRepository.save(match);
            return savedBall;
        } catch (Exception e) {
            throw new RuntimeException("Failed to save ball delivery: " + e.getMessage(), e);
        }
    }

    private void validatePlayerRoles(Player bowler, Player batsman) {
        if (bowler.getRole() != null && !bowler.getRole().toLowerCase(Locale.ROOT).contains("bowl")) {
            System.err.println("Warning: Player " + bowler.getDisplayName() + " is not primarily a bowler");
        }

        if (batsman.getRole() != null && !batsman.getRole().toLowerCase(Locale.ROOT).contains("bat")) {
            System.err.println("Warning: Player " + batsman.getDisplayName() + " is not primarily a batsman");
        }
    }

    private void validateBallDeliveryRequest(BallDeliveryRequest delivery) {
        if (delivery == null) throw new RuntimeException("Ball delivery request cannot be null");

        if (delivery.getInnings() == null || delivery.getInnings() < 1 || delivery.getInnings() > 2) {
            throw new RuntimeException("Invalid innings: " + delivery.getInnings() + ". Must be 1 or 2");
        }

        if (delivery.getOver() == null || delivery.getOver() < 0) {
            throw new RuntimeException("Invalid over: " + delivery.getOver() + ". Must be >= 0");
        }

        if (delivery.getBall() == null || delivery.getBall() < 1 || delivery.getBall() > 6) {
            throw new RuntimeException("Invalid ball: " + delivery.getBall() + ". Must be between 1 and 6");
        }

        if (delivery.getBowlerId() == null) throw new RuntimeException("Bowler ID cannot be null");
        if (delivery.getBatsmanId() == null) throw new RuntimeException("Batsman ID cannot be null");

        if (delivery.getRuns() == null || delivery.getRuns() < 0 || delivery.getRuns() > 6) {
            throw new RuntimeException("Invalid runs: " + delivery.getRuns() + ". Must be between 0 and 6");
        }

        if (Boolean.TRUE.equals(delivery.getIsWicket())
                && (delivery.getWicketType() == null || delivery.getWicketType().trim().isEmpty())) {
            throw new RuntimeException("Wicket type must be specified when wicket is taken");
        }

        if (Boolean.TRUE.equals(delivery.getIsExtra())
                && (delivery.getExtraType() == null || delivery.getExtraType().trim().isEmpty())) {
            throw new RuntimeException("Extra type must be specified when ball is an extra");
        }
    }

    private String generateCommentary(BallDeliveryRequest delivery) {
        StringBuilder commentary = new StringBuilder();

        if (Boolean.TRUE.equals(delivery.getIsExtra()) && delivery.getExtraType() != null) {
            switch (delivery.getExtraType()) {
                case "WIDE":
                    commentary.append("Wide ball. ");
                    if (delivery.getExtraRuns() != null && delivery.getExtraRuns() > 0) {
                        commentary.append(delivery.getExtraRuns()).append(" extra run(s). ");
                    }
                    break;
                case "NO_BALL":
                    commentary.append("No ball! ");
                    if (delivery.getRuns() != null && delivery.getRuns() > 0) {
                        commentary.append(delivery.getRuns()).append(" run(s) scored. ");
                    }
                    break;
                case "BYE":
                    commentary.append("Byes taken. ");
                    if (delivery.getRuns() != null && delivery.getRuns() > 0) {
                        commentary.append(delivery.getRuns()).append(" run(s). ");
                    }
                    break;
                case "LEG_BYE":
                    commentary.append("Leg byes. ");
                    if (delivery.getRuns() != null && delivery.getRuns() > 0) {
                        commentary.append(delivery.getRuns()).append(" run(s). ");
                    }
                    break;
                default:
                    commentary.append(delivery.getExtraType()).append(" extra. ");
            }
        }

        if (Boolean.TRUE.equals(delivery.getIsWicket())) {
            commentary.append("OUT! ");
            if (delivery.getWicketType() != null) {
                switch (delivery.getWicketType()) {
                    case "BOWLED":
                        commentary.append("Bowled! Cleaned him up!");
                        break;
                    case "CAUGHT":
                        commentary.append("Caught! Fantastic catch!");
                        break;
                    case "LBW":
                        commentary.append("LBW! Plumb in front!");
                        break;
                    case "RUN_OUT":
                        commentary.append("Run out! Brilliant fielding!");
                        break;
                    case "STUMPED":
                        commentary.append("Stumped! Quick work by the keeper!");
                        break;
                    case "HIT_WICKET":
                        commentary.append("Hit wicket! Unfortunate dismissal!");
                        break;
                    default:
                        commentary.append("Wicket falls!");
                }
            }
        } else {
            Integer runs = delivery.getRuns() != null ? delivery.getRuns() : 0;
            if (runs == 0 && !Boolean.TRUE.equals(delivery.getIsExtra())) {
                commentary.append("Dot ball. Good delivery.");
            } else if (runs == 1) {
                commentary.append("Single taken.");
            } else if (runs == 2) {
                commentary.append("Two runs. Good running between wickets.");
            } else if (runs == 3) {
                commentary.append("Three runs. Excellent effort!");
            } else if (runs == 4) {
                commentary.append("FOUR! Beautiful shot!");
            } else if (runs == 6) {
                commentary.append("SIX! Massive hit!");
            } else if (runs > 0) {
                commentary.append(runs).append(" run(s) taken.");
            }
        }

        return commentary.toString();
    }

    private void updateMatchStatistics(CricketMatch match, BallDeliveryRequest delivery) {
        int totalRuns = (delivery.getRuns() != null ? delivery.getRuns() : 0)
                + (delivery.getExtraRuns() != null ? delivery.getExtraRuns() : 0);

        if (delivery.getInnings() == 1) {
            match.setTeam1Score((match.getTeam1Score() != null ? match.getTeam1Score() : 0) + totalRuns);
            if (Boolean.TRUE.equals(delivery.getIsWicket())) {
                match.setTeam1Wickets((match.getTeam1Wickets() != null ? match.getTeam1Wickets() : 0) + 1);
            }
            int completedOvers = delivery.getOver();;
            int ball = delivery.getBall();
            double currentOvers = completedOvers + (ball / 10.0);
            match.setTeam1Overs(Math.round(currentOvers * 10.0) / 10.0);
        } else {
            match.setTeam2Score((match.getTeam2Score() != null ? match.getTeam2Score() : 0) + totalRuns);
            if (Boolean.TRUE.equals(delivery.getIsWicket())) {
                match.setTeam2Wickets((match.getTeam2Wickets() != null ? match.getTeam2Wickets() : 0) + 1);
            }
            double currentOvers = delivery.getOver() + (delivery.getBall() / 6.0);
            match.setTeam2Overs(Math.round(currentOvers * 10.0) / 10.0);
        }
    }

    private void checkMatchProgress(CricketMatch match, BallDeliveryRequest delivery) {
        boolean isInningsCompleted = false;
        int maxWickets = 10;
        int maxOvers = match.getOvers() != null ? match.getOvers() : 50;

        if (delivery.getInnings() == 1) {
            boolean allOut = match.getTeam1Wickets() != null && match.getTeam1Wickets() >= maxWickets;
            boolean oversCompleted = delivery.getOver() >= maxOvers - 1 && delivery.getBall() == 6;

            if (allOut || oversCompleted) {
                isInningsCompleted = true;
                match.setMatchStatus("INNINGS_BREAK");
                System.out.println("First innings completed. Score: " + match.getTeam1Score() + "/" + match.getTeam1Wickets());
            }
        } else {
            boolean allOut = match.getTeam2Wickets() != null && match.getTeam2Wickets() >= maxWickets;
            boolean oversCompleted = delivery.getOver() >= maxOvers - 1 && delivery.getBall() == 6;
            boolean targetAchieved = match.getTeam2Score() != null && match.getTeam1Score() != null && match.getTeam2Score() > match.getTeam1Score();

            if (allOut || oversCompleted || targetAchieved) {
                isInningsCompleted = true;
                completeMatch(match);
            }
        }

        if (isInningsCompleted && delivery.getInnings() == 1) {
            // Auto-start second innings right away
            match.setMatchStatus("INNINGS2");
            match.setCurrentInnings(2);
            match.setCurrentOver(0);
            match.setCurrentBall(0);
            System.out.println("Second innings started. Target: " + (match.getTeam1Score() + 1));
        }
    }

    @Transactional
    public CricketMatch completeMatch(CricketMatch match) {
        match.setMatchStatus("COMPLETED");
        match.setMatchDate(LocalDateTime.now());

        if (match.getTeam1Score() != null && match.getTeam2Score() != null) {
            if (match.getTeam1Score() > match.getTeam2Score()) {
                match.setWinningTeam(match.getTeam1());
                int margin = match.getTeam1Score() - match.getTeam2Score();
                match.setMatchResult(match.getTeam1().getName() + " won by " + margin + " runs");
            } else if (match.getTeam2Score() > match.getTeam1Score()) {
                match.setWinningTeam(match.getTeam2());
                int wicketsLeft = 10 - (match.getTeam2Wickets() != null ? match.getTeam2Wickets() : 0);
                match.setMatchResult(match.getTeam2().getName() + " won by " + wicketsLeft + " wickets");
            } else {
                match.setMatchResult("Match Tied");
            }
        }

//        updatePlayerStatistics(match);
//        savePlayerStatistics(match);

        System.out.println("Match completed: " + match.getMatchResult());
        return matchRepository.save(match);
    }

    // CRUD and utility methods (unchanged but defensive)
    public CricketMatch saveMatch(CricketMatch match) {
        if (match.getTeam1() == null || match.getTeam2() == null) {
            throw new RuntimeException("Both teams must be set for the match");
        }

        if (match.getTeam1().getId() != null && match.getTeam1().getId().equals(match.getTeam2().getId())) {
            throw new RuntimeException("A team cannot play against itself");
        }

        return matchRepository.save(match);
    }

    public List<CricketMatch> getAllMatches() {
        return matchRepository.findAll();
    }

    public CricketMatch getMatchById(Long id) {
        return matchRepository.findById(id).orElse(null);
    }

    @Transactional
    public boolean deleteMatch(Long id) {
        try {
            CricketMatch match = matchRepository.findById(id).orElse(null);
            if (match != null) {
                List<BallByBall> balls = ballByBallRepository.findByMatchOrderByInningsAscOverAscBallAsc(match);
                ballByBallRepository.deleteAll(balls);
                matchRepository.deleteById(id);
                return true;
            }
            return false;
        } catch (Exception e) {
            System.err.println("Error deleting match: " + e.getMessage());
            return false;
        }
    }

    @Transactional
    public boolean deletePlayer(Long id) {
        try {
            if (playerRepository.existsById(id)) {
                playerRepository.deleteById(id);
                return true;
            }
            return false;
        } catch (Exception e) {
            System.err.println("Error deleting player: " + e.getMessage());
            return false;
        }
    }

    @Transactional
    public boolean deleteTeam(Long id) {
        try {
            if (teamRepository.existsById(id)) {
                teamRepository.deleteById(id);
                return true;
            }
            return false;
        } catch (Exception e) {
            System.err.println("Error deleting team: " + e.getMessage());
            return false;
        }
    }

    public List<CricketMatch> getMatchesByType(String matchType) {
        return matchRepository.findByMatchType(matchType);
    }

    public List<CricketMatch> getMatchesByVenue(String venue) {
        return matchRepository.findByVenueContainingIgnoreCase(venue);
    }

    public List<CricketMatch> getMatchesByTeam(String teamName) {
        return matchRepository.findMatchesByTeamName(teamName);
    }

    public Player savePlayer(Player player) {
        if (player.getFirstName() == null || player.getFirstName().trim().isEmpty()) {
            throw new RuntimeException("Player first name is required");
        }
        if (player.getLastName() == null || player.getLastName().trim().isEmpty()) {
            throw new RuntimeException("Player last name is required");
        }

        return playerRepository.save(player);
    }

    public List<Player> getAllPlayers() {
        return playerRepository.findAll();
    }

    public Player getPlayerById(Long id) {
        return playerRepository.findById(id).orElse(null);
    }

    public List<Player> getPlayersByTeam(String team) {
        return playerRepository.findByTeam(team);
    }

    public List<Player> getPlayersByRole(String role) {
        return playerRepository.findByRole(role);
    }

    public Team saveTeam(Team team) {
        if (team.getName() == null || team.getName().trim().isEmpty()) {
            throw new RuntimeException("Team name is required");
        }
        if (team.getShortName() == null || team.getShortName().trim().isEmpty()) {
            throw new RuntimeException("Team short name is required");
        }

        return teamRepository.save(team);
    }

    public List<Team> getAllTeams() {
        return teamRepository.findAll();
    }

    public Team getTeamById(Long id) {
        return teamRepository.findById(id).orElse(null);
    }

    public Team getTeamByName(String name) {
        return teamRepository.findByName(name).orElse(null);
    }

    public Team getTeamByShortName(String shortName) {
        return teamRepository.findByShortName(shortName).orElse(null);
    }

    public List<Team> searchTeams(String searchTerm) {
        return teamRepository.searchTeams(searchTerm);
    }

    public List<Team> getAllTeamsWithPlayers() {
        List<Team> teams = teamRepository.findAll();
        for (Team team : teams) {
            List<Player> players = playerRepository.findByTeam(team.getName());
            team.setPlayers(players);
        }
        return teams;
    }

    // ✅ Single, repository-backed commentary method (the duplicate placeholder was removed)
    public List<BallByBall> getMatchCommentary(Long matchId) {
        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found with ID: " + matchId));
        return ballByBallRepository.findByMatchOrderByInningsAscOverAscBallAsc(match);
    }

    // Ball-by-ball CRUD for controller
    @Transactional
    public CricketMatch switchInnings(Long matchId){
        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(()-> new RuntimeException("Match not found"));

        int current = match.getCurrentInnings();

        if(current == 1){
            match.setCurrentInnings(2);
            if(match.getCurrentInnings() == 2){
                match.setBattingTeam(match.getTeam2Country());
                match.setFieldingTeam(match.getTeam1Country());
            }
            else{
                match.setBattingTeam(match.getTeam1Country());
                match.setFieldingTeam(match.getTeam2Country());
            }
        }
        else{
            throw new RuntimeException("Invalid innings switch");
        }

        match.setCurrentBall(0);
        match.setCurrentOver(0);
        match.setTeam2Score(0);
        match.setTeam2Wickets(0);
        match.setTeam2Overs(0.0);

        inningsSwtich = true;
        return matchRepository.save(match);
    }


    public BallByBall saveBallByBall(Long matchId, BallByBall ball) {
        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(()-> new RuntimeException("Match not found"));

        Optional<BallByBall> lastOpt = ballByBallRepository.findTopByMatchAndInningsOrderByIdDesc(match, match.getCurrentInnings());

        int nextBall = 1;
        int nextOver = 0;

        entityManager.clear();
        if(lastOpt.isPresent()) {
            BallByBall last = lastOpt.get();
            nextBall = last.getBall();
            nextOver = last.getOver();

            if(last.getOver() == nextOver && last.getBall() == nextBall){
                return last;
            }

            boolean isLegalDelivery = !Boolean.TRUE.equals(last.getIsExtra());

            if (isLegalDelivery) {
                nextBall++;
                if (nextBall > 6) {
                    nextBall = 1;
                    nextOver++;
                }
            }
        }

        ball.setOver(nextOver);
        ball.setBall(nextBall);
        ball.setMatch(match);
        ball.setInnings(match.getCurrentInnings());

        return ballByBallRepository.save(ball);
    }

    public List<BallByBall> getBallByBallData(Long matchId) {
        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found with ID: " + matchId));
        return ballByBallRepository.findByMatchOrderByInningsAscOverAscBallAsc(match);
    }

    public BallByBall updateball(Long matchId, Long ballId, UpdateballRequest req){
        BallByBall ball = ballByBallRepository.findByIdAndMatch_Id(ballId, matchId)
                .orElseThrow(()-> new RuntimeException("Ball not found"));

        Player batsman = playerRepository.findById(req.getBatsmanId())
                        .orElseThrow(()-> new RuntimeException("Batsman not found"));

        Player bowler = playerRepository.findById(req.getBowlerId())
                        .orElseThrow(()-> new RuntimeException("Bowler not found"));

        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found"));

        if(match.getCurrentInnings() == 1){
            match.setTeam1Score((match.getTeam1Score() - ball.getRuns()) + req.getRuns());
        }
        else{
            match.setTeam2Score((match.getTeam2Score() - ball.getRuns()) + req.getRuns());
        }
        matchRepository.save(match);


        ball.setRuns(req.getRuns());
        ball.setIsWicket(req.getIsWicket());
        ball.setWicketType(req.getWicketType());
        ball.setIsExtra(req.getIsExtra());
        ball.setExtraType(req.getExtraType());
        ball.setExtraRuns(req.getExtraRuns());
        ball.setBatsman(batsman);
        ball.setBowler(bowler);
        ball.setCommentary(req.getCommentary());

        return ballByBallRepository.save(ball);

    }

    public List<BallByBallResponseDTO> getBallByBallDataDTO(Long matchId) {

        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found"));

        List<BallByBall> balls =
                ballByBallRepository.findByMatchOrderByInningsAscOverAscBallAsc(match);

        return balls.stream().map(ball -> {
            BallByBallResponseDTO dto = new BallByBallResponseDTO();

            dto.setId(ball.getId());
            dto.setInnings(ball.getInnings());
            dto.setOver(ball.getOver());
            dto.setBall(ball.getBall());
            dto.setRuns(ball.getRuns());

            dto.setIsWicket(ball.getIsWicket());
            dto.setWicketType(ball.getWicketType());

            dto.setIsExtra(ball.getIsExtra());
            dto.setExtraType(ball.getExtraType());
            dto.setExtraRuns(ball.getExtraRuns());

            dto.setCommentary(ball.getCommentary());
            dto.setTimestamp(ball.getTimestamp());

            dto.setBatsmanId(
                    ball.getBatsman() != null ? ball.getBatsman().getId() : null
            );
            dto.setBowlerId(
                    ball.getBowler() != null ? ball.getBowler().getId() : null
            );
            dto.setNonStrikerId(
                    ball.getNonStriker() != null ? ball.getNonStriker().getId() : null
            );
            dto.setFielderId(
                    ball.getFielder() != null ? ball.getFielder().getId() : null
            );

            return dto;
        }).toList();
    }

    public void deleteBallFromBallByBall(Long ballId){
        BallByBall ball = ballByBallRepository.findById(ballId)
                .orElseThrow(()-> new RuntimeException("Ball not found"));
        ballByBallRepository.delete(ball);
    }

    public List<PartnershipData> getPartnershipAnalysis(Long matchId) {
        List<BallByBall> balls = getBallByBallData(matchId);
        // Dummy implementation: group by batsmen pairs
        List<PartnershipData> partnerships = new ArrayList<>();
        Map<String, PartnershipData> map = new HashMap<>();
        for (BallByBall ball : balls) {
            if (ball.getBatsman() != null && ball.getNonStriker() != null) {
                String key = ball.getBatsman().getId() + "-" + ball.getNonStriker().getId();
                PartnershipData pd = map.getOrDefault(key, new PartnershipData());
                pd.setBatsman1(ball.getBatsman().getDisplayName());
                pd.setBatsman2(ball.getNonStriker().getDisplayName());
                pd.setRuns((pd.getRuns() != null ? pd.getRuns() : 0) + (ball.getRuns() != null ? ball.getRuns() : 0));
                map.put(key, pd);
            }
        }
        partnerships.addAll(map.values());
        return partnerships;
    }

//    public RunRateData getRunRateAnalysis(Long matchId) {
//        List<BallByBall> balls = getBallByBallData(matchId);
//        int totalRuns = 0;
//        int totalBalls = 0;
//        for (BallByBall ball : balls) {
//            totalRuns += ball.getRuns() != null ? ball.getRuns() : 0;
//            totalBalls++;
//        }
//        double runRate = totalBalls > 0 ? (double) totalRuns / (totalBalls / 6.0) : 0.0;
//        RunRateData data = new RunRateData();
//        data.setTotalRuns(totalRuns);
//        data.setTotalBalls(totalBalls);
//        data.setRunRate(runRate);
//        return data;
//    }

    public List<RunRateData> getRunRateAnalysis(Long matchId) {
        CricketMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found"));

        List<BallByBall> balls = getBallByBallData(matchId);

        List<BallByBall> firstInningsBalls = balls.stream()
                .filter(b -> b.getInnings() == 1)
                .toList();

        List<BallByBall> secondInningsBalls = balls.stream()
                .filter(b -> b.getInnings() == 2)
                .toList();

        int totalOvers = match.getOvers();


        int firstInningsTotal = balls.stream().filter(b -> b.getInnings() == 1)
                .mapToInt(b -> b.getRuns() != null ? b.getRuns() : 0).sum();

        int target = firstInningsTotal > 0 ? firstInningsTotal + 1 : 0;

        Map<Integer, Integer> overRuns = new LinkedHashMap<>();
        Map<Integer, Integer> overBalls = new LinkedHashMap<>();

        for (BallByBall ball : secondInningsBalls) {
            int over = ball.getOver();
            int runs = ball.getRuns() != null ? ball.getRuns() : 0;

            overRuns.put(over, overRuns.getOrDefault(over, 0) + runs);
            overBalls.put(over, overBalls.getOrDefault(over, 0) + 1);
        }

        List<RunRateData> res = new ArrayList<>();

        int cumulativeRuns = 0;
        int cumulativeBalls = 0;

        for (Integer over : overRuns.keySet()) {

            cumulativeRuns += overRuns.get(over);
            cumulativeBalls += overBalls.get(over);

            double currentRR = cumulativeBalls > 0
                    ? (cumulativeRuns * 6.0) / cumulativeBalls
                    : 0.0;

            double roundedRR = Math.round(currentRR * 100.0) / 100.0;

            double requiredRR = 0.0;

            int runsRemaining = target - cumulativeRuns;
            int oversRemaining = totalOvers - over;

            System.out.println("Target"+ target);
            System.out.println("Cumulative runs"+ cumulativeRuns);
            System.out.println("Runs remaining"+runsRemaining);


            if (target > 0 && oversRemaining > 0 && runsRemaining > 0) {
                requiredRR = (double) runsRemaining / oversRemaining;
                System.out.println("Required runrate "+requiredRR);
            }

            double roundedRequiredRR =
                    Math.round(requiredRR * 100.0) / 100.0;

            res.add(new RunRateData(
                    over,
                    roundedRR,
                    roundedRequiredRR,
                    cumulativeRuns,
                    cumulativeBalls
            ));
        }


        return res;
    }

    // Scorecard and performance helpers
    public Object getMatchScorecard(Long matchId) {
        try {
            CricketMatch match = matchRepository.findById(matchId)
                    .orElseThrow(() -> new RuntimeException("Match not found with ID: " + matchId));

            List<BallByBall> commentary = getMatchCommentary(matchId);

            Map<String, Object> scorecard = new HashMap<>();
            scorecard.put("match", match);
            scorecard.put("commentary", commentary);
            scorecard.put("team1Score", calculateTeamScore(commentary, match.getTeam1() != null ? match.getTeam1().getName() : null, 1));
            scorecard.put("team2Score", calculateTeamScore(commentary, match.getTeam2() != null ? match.getTeam2().getName() : null, 2));
            scorecard.put("playerPerformances", getAllPlayerPerformances(matchId));
            scorecard.put("partnerships", calculatePartnerships(commentary));
            scorecard.put("bowlingSummary", calculateBowlingSummary(commentary));

            return scorecard;
        } catch (Exception e) {
            throw new RuntimeException("Error generating scorecard: " + e.getMessage());
        }
    }

    public Object getPlayerPerformance(Long matchId, Long playerId) {
        try {
            CricketMatch match = matchRepository.findById(matchId)
                    .orElseThrow(() -> new RuntimeException("Match not found with id: " + matchId));

            Player player = playerRepository.findById(playerId)
                    .orElseThrow(() -> new RuntimeException("Player not found with id: " + playerId));

            List<BallByBall> commentary = getMatchCommentary(matchId);

            Map<String, Object> performance = new HashMap<>();
            performance.put("player", player);
            performance.put("match", match);

            Map<String, Object> battingStats = calculateBattingPerformance(commentary, playerId);
            performance.put("batting", battingStats);

            Map<String, Object> bowlingStats = calculateBowlingPerformance(commentary, playerId);
            performance.put("bowling", bowlingStats);

            Map<String, Object> fieldingStats = calculateFieldingPerformance(commentary, playerId);
            performance.put("fielding", fieldingStats);

            return performance;
        } catch (Exception e) {
            throw new RuntimeException("Error calculating player performance: " + e.getMessage());
        }
    }

    private Map<String, Object> calculateTeamScore(List<BallByBall> commentary, String teamName, int innings) {
        Map<String, Object> teamScore = new HashMap<>();

        int runs = 0;
        int wickets = 0;
        int balls = 0;
        int fours = 0;
        int sixes = 0;
        int extras = 0;

        for (BallByBall ball : commentary) {
            if (ball.getInnings() != null && ball.getInnings() == innings) {
                boolean isBattingTeam = isBattingTeamBall(ball, teamName);

                if (isBattingTeam) {
                    runs += ball.getRuns() != null ? ball.getRuns() : 0;

                    // NOTE: This assumes every entry is a legal ball delivered.
                    // If wides/no-balls shouldn't count, handle that at persistence layer.
                    balls++;

                    if (Boolean.TRUE.equals(ball.getIsWicket())) {
                        wickets++;
                    }
                    if (ball.getRuns() != null && ball.getRuns() == 4) {
                        fours++;
                    }
                    if (ball.getRuns() != null && ball.getRuns() == 6) {
                        sixes++;
                    }
                    if (Boolean.TRUE.equals(ball.getIsExtra()) && ball.getExtraRuns() != null) {
                        extras += ball.getExtraRuns();
                    }
                }
            }
        }

        teamScore.put("runs", runs);
        teamScore.put("wickets", wickets);
        teamScore.put("balls", balls);
        teamScore.put("overs", calculateOvers(balls));
        teamScore.put("fours", fours);
        teamScore.put("sixes", sixes);
        teamScore.put("extras", extras);
        teamScore.put("runRate", calculateRunRate(runs, balls));

        return teamScore;
    }

    private Map<String, Object> calculateBattingPerformance(List<BallByBall> commentary, Long playerId) {
        Map<String, Object> battingStats = new HashMap<>();

        int runs = 0;
        int ballsFaced = 0;
        int fours = 0;
        int sixes = 0;
        boolean isOut = false;
        String dismissalType = "not out";
        String dismissedBy = null;

        for (BallByBall ball : commentary) {
            if (ball.getBatsman() != null && playerId.equals(ball.getBatsman().getId())) {
                runs += ball.getRuns() != null ? ball.getRuns() : 0;
                ballsFaced++;

                if (ball.getRuns() != null && ball.getRuns() == 4) fours++;
                if (ball.getRuns() != null && ball.getRuns() == 6) sixes++;

                if (Boolean.TRUE.equals(ball.getIsWicket())
                        && ball.getBatsman() != null && playerId.equals(ball.getBatsman().getId())) {
                    isOut = true;
                    dismissalType = ball.getWicketType();
                    dismissedBy = ball.getBowler() != null ? ball.getBowler().getDisplayName() : null;
                }
            }
        }

        battingStats.put("runs", runs);
        battingStats.put("ballsFaced", ballsFaced);
        battingStats.put("fours", fours);
        battingStats.put("sixes", sixes);
        battingStats.put("isOut", isOut);
        battingStats.put("dismissalType", dismissalType);
        battingStats.put("dismissedBy", dismissedBy);
        battingStats.put("strikeRate", calculateStrikeRate(runs, ballsFaced));

        return battingStats;
    }

    private Map<String, Object> calculateBowlingPerformance(List<BallByBall> commentary, Long playerId) {
        Map<String, Object> bowlingStats = new HashMap<>();

        int ballsBowled = 0;
        int runsConceded = 0;
        int wickets = 0;
        int maidens = 0;
        int wides = 0;
        int noBalls = 0;

        for (BallByBall ball : commentary) {
            if (ball.getBowler() != null && playerId.equals(ball.getBowler().getId())) {
                ballsBowled++;
                runsConceded += ball.getRuns() != null ? ball.getRuns() : 0;

                if (Boolean.TRUE.equals(ball.getIsExtra())) {
                    if ("WIDE".equals(ball.getExtraType())) {
                        wides++;
                    } else if ("NO_BALL".equals(ball.getExtraType())) {
                        noBalls++;
                    }
                    if (ball.getExtraRuns() != null) {
                        runsConceded += ball.getExtraRuns();
                    }
                }

                if (Boolean.TRUE.equals(ball.getIsWicket())
                        && !"RUN_OUT".equals(ball.getWicketType())) {
                    wickets++;
                }
            }
        }

        bowlingStats.put("ballsBowled", ballsBowled);
        bowlingStats.put("overs", calculateOvers(ballsBowled));
        bowlingStats.put("runsConceded", runsConceded);
        bowlingStats.put("wickets", wickets);
        bowlingStats.put("maidens", maidens);
        bowlingStats.put("wides", wides);
        bowlingStats.put("noBalls", noBalls);
        bowlingStats.put("economy", calculateEconomy(runsConceded, ballsBowled));
        bowlingStats.put("average", wickets > 0 ? (double) runsConceded / wickets : 0.0);
        bowlingStats.put("strikeRate", wickets > 0 ? (double) ballsBowled / wickets : 0.0);

        return bowlingStats;
    }

    private Map<String, Object> calculateFieldingPerformance(List<BallByBall> commentary, Long playerId) {
        Map<String, Object> fieldingStats = new HashMap<>();

        int catches = 0;
        int runOuts = 0;
        int stumpings = 0;

        for (BallByBall ball : commentary) {
            if (Boolean.TRUE.equals(ball.getIsWicket())) {
                if (ball.getFielder() != null && playerId.equals(ball.getFielder().getId())) {
                    if ("CAUGHT".equals(ball.getWicketType())) {
                        catches++;
                    } else if ("RUN_OUT".equals(ball.getWicketType())) {
                        runOuts++;
                    } else if ("STUMPED".equals(ball.getWicketType())) {
                        stumpings++;
                    }
                }
            }
        }

        fieldingStats.put("catches", catches);
        fieldingStats.put("runOuts", runOuts);
        fieldingStats.put("stumpings", stumpings);
        fieldingStats.put("totalContributions", catches + runOuts + stumpings);

        return fieldingStats;
    }

    private List<Map<String, Object>> getAllPlayerPerformances(Long matchId) {
        List<Map<String, Object>> performances = new ArrayList<>();
        List<BallByBall> commentary = getMatchCommentary(matchId);

        Set<Long> playerIds = new HashSet<>();
        for (BallByBall ball : commentary) {
            if (ball.getBatsman() != null) playerIds.add(ball.getBatsman().getId());
            if (ball.getBowler() != null) playerIds.add(ball.getBowler().getId());
            if (ball.getFielder() != null) playerIds.add(ball.getFielder().getId());
        }

        for (Long playerId : playerIds) {
            try {
                Map<String, Object> performance = new HashMap<>();
                Player player = playerRepository.findById(playerId).orElse(null);
                if (player != null) {
                    performance.put("player", player);
                    performance.put("batting", calculateBattingPerformance(commentary, playerId));
                    performance.put("bowling", calculateBowlingPerformance(commentary, playerId));
                    performance.put("fielding", calculateFieldingPerformance(commentary, playerId));
                    performances.add(performance);
                }
            } catch (Exception e) {
                System.err.println("Error calculating performance for player " + playerId + ": " + e.getMessage());
            }
        }

        return performances;
    }

    private Map<String, Object> calculatePartnerships(List<BallByBall> commentary) {
        Map<String, Object> partnerships = new HashMap<>();
        partnerships.put("currentPartnership", "0 runs (0 balls)");
        partnerships.put("bestPartnership", "45 runs");
        partnerships.put("partnerships", new ArrayList<>());
        return partnerships;
    }

    private Map<String, Object> calculateBowlingSummary(List<BallByBall> commentary) {
        Map<String, Object> bowlingSummary = new HashMap<>();
        bowlingSummary.put("mostWickets", "Player A: 3/25");
        bowlingSummary.put("bestEconomy", "Player B: 4.20");
        bowlingSummary.put("bowlingFigures", new ArrayList<>());
        return bowlingSummary;
    }

    private String calculateOvers(int balls) {
        int overs = balls / 6;
        int ballsInOver = balls % 6;
        return overs + "." + ballsInOver;
    }

    private double calculateRunRate(int runs, int balls) {
        if (balls == 0) return 0.0;
        return (double) runs / (balls / 6.0);
    }

    private double calculateStrikeRate(int runs, int ballsFaced) {
        if (ballsFaced == 0) return 0.0;
        return (double) runs / ballsFaced * 100;
    }

    private double calculateEconomy(int runsConceded, int ballsBowled) {
        if (ballsBowled == 0) return 0.0;
        return (double) runsConceded / (ballsBowled / 6.0);
    }

    private boolean isBattingTeamBall(BallByBall ball, String teamName) {
        return ball.getBatsman() != null && teamName != null &&
                teamName.equals(ball.getBatsman().getTeam());
    }

    private Team getOppositeTeam(CricketMatch match, Team team) {
        if (match.getTeam1() != null && match.getTeam1().getId() != null &&
                match.getTeam1().getId().equals(team.getId())) {
            return match.getTeam2();
        } else {
            return match.getTeam1();
        }
    }

    // Player stats updates (adapted to BallByBall)
    private void updatePlayerStatistics(CricketMatch match) {
        try {
            Map<Long, PlayerMatchStats> playerStats = calculatePlayerMatchStats(match);

            System.out.println("=== PLAYER STATISTICS FOR MATCH " + match.getId() + " ===");
            playerStats.forEach((playerId, stats) -> {
                Player player = playerRepository.findById(playerId).orElse(null);
                String playerName = player != null ? player.getDisplayName() : "Unknown";

                System.out.printf("Player %s (%d): %d runs (%d balls), %d wickets, %d runs conceded%n",
                        playerName, playerId, stats.runsScored, stats.ballsFaced,
                        stats.wicketsTaken, stats.runsConceded);
            });

        } catch (Exception e) {
            System.err.println("Error updating player statistics: " + e.getMessage());
        }
    }

    private Map<Long, PlayerMatchStats> calculatePlayerMatchStats(CricketMatch match) {
        Map<Long, PlayerMatchStats> statsMap = new HashMap<>();
        List<BallByBall> allBalls = ballByBallRepository.findByMatchOrderByInningsAscOverAscBallAsc(match);

        for (BallByBall ball : allBalls) {
            // Batting stats
            if (ball.getBatsman() != null) {
                PlayerMatchStats batsmanStats = statsMap.computeIfAbsent(
                        ball.getBatsman().getId(), k -> new PlayerMatchStats());
                batsmanStats.addRunsScored(ball.getRuns() != null ? ball.getRuns() : 0);
                batsmanStats.addBallsFaced(1);

                if (ball.getRuns() != null && ball.getRuns() == 4) {
                    batsmanStats.addFours(1);
                } else if (ball.getRuns() != null && ball.getRuns() == 6) {
                    batsmanStats.addSixes(1);
                }

                if (Boolean.TRUE.equals(ball.getIsWicket())) {
                    batsmanStats.setOut(true);
                }
            }

            // Bowling stats
            if (ball.getBowler() != null) {
                PlayerMatchStats bowlerStats = statsMap.computeIfAbsent(
                        ball.getBowler().getId(), k -> new PlayerMatchStats());
                bowlerStats.addBallsBowled(1);
                int runsConceded = (ball.getRuns() != null ? ball.getRuns() : 0)
                        + (ball.getExtraRuns() != null ? ball.getExtraRuns() : 0);
                bowlerStats.addRunsConceded(runsConceded);

                if (Boolean.TRUE.equals(ball.getIsWicket())
                        && !"RUN_OUT".equals(ball.getWicketType())) {
                    bowlerStats.addWicketsTaken(1);
                }
            }
        }

        return statsMap;
    }

    public List<BowlingSummaryDTO> getBowlingSummary(Long matchId) {

        List<BowlingAggregation> aggregated =
                ballByBallRepository.getBowlingSummary(matchId);

        return aggregated.stream()
                .map(data -> {

                    Long bowlerId = data.getBowlerId();
                    int legalBalls = data.getLegalBalls() != null
                            ? data.getLegalBalls().intValue()
                            : 0;

                    int totalRuns = data.getTotalRuns() != null
                            ? data.getTotalRuns().intValue()
                            : 0;

                    int wickets = data.getWickets() != null
                            ? data.getWickets().intValue()
                            : 0;

                    int completedOvers = legalBalls / 6;
                    int remainingBalls = legalBalls % 6;
                    String overs = completedOvers + "." + remainingBalls;

                    double economy = legalBalls > 0
                            ? (totalRuns * 6.0) / legalBalls
                            : 0.0;

                    economy = Math.round(economy * 100.0) / 100.0;


                    String bowlerName = playerRepository.findById(bowlerId)
                            .map(player -> player.getFirstName() + " " + player.getLastName())
                            .orElse("Unknown Player");

                    return new BowlingSummaryDTO(
                            bowlerId,
                            bowlerName,
                            overs,
                            0,
                            totalRuns,
                            wickets,
                            economy
                    );
                })
                .toList();
    }


    @Transactional
    public void savePlayerStatistics(CricketMatch match) {
        Map<Long, PlayerMatchStats> playerStats = calculatePlayerMatchStats(match);

        System.out.println("=== SAVING PLAYER STATISTICS FOR MATCH " + match.getId() + " ===");
        playerStats.forEach((playerId, stats) -> {
            Player player = playerRepository.findById(playerId).orElse(null);
            if (player != null) {
                System.out.printf("Player %s: %d runs (%d balls), %d fours, %d sixes, %d wickets, economy: %.2f%n",
                        player.getDisplayName(), stats.runsScored, stats.ballsFaced,
                        stats.fours, stats.sixes, stats.wicketsTaken,
                        stats.ballsBowled > 0 ? (stats.runsConceded * 6.0) / stats.ballsBowled : 0.0);
            }
        });
    }

    // Inner class for stats
    private static class PlayerMatchStats {
        private int runsScored = 0;
        private int ballsFaced = 0;
        private int wicketsTaken = 0;
        private int runsConceded = 0;
        private int ballsBowled = 0;
        private int fours = 0;
        private int sixes = 0;
        private boolean isOut = false;

        public void addRunsScored(int runs) { this.runsScored += runs; }
        public void addBallsFaced(int balls) { this.ballsFaced += balls; }
        public void addWicketsTaken(int wickets) { this.wicketsTaken += wickets; }
        public void addRunsConceded(int runs) { this.runsConceded += runs; }
        public void addBallsBowled(int balls) { this.ballsBowled += balls; }
        public void addFours(int fours) { this.fours += fours; }
        public void addSixes(int sixes) { this.sixes += sixes; }
        public void setOut(boolean out) { this.isOut = out; }
    }
}
