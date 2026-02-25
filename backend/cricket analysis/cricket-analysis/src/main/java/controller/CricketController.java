package controller;

import dto.*;
import entity.BallByBall;
import entity.CricketMatch;
import entity.Player;
import entity.Team;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import repository.TeamRepository;
import services.CricketService;
import services.ReportService;
import services.FieldPositionService;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RestController
@RequestMapping("/api/cricket")
public class CricketController {

    @Autowired
    private CricketService cricketService;

    @Autowired
    private ReportService reportService;

    @Autowired
    private FieldPositionService fieldPositionService;

    @Autowired
    private TeamRepository teamRepository;


    // Health check endpoint
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "OK");
        response.put("message", "Cricket API is running");
        return ResponseEntity.ok(response);
    }

    // Enhanced Player endpoints with unique constraint handling
    @PostMapping("/players")
    public ResponseEntity<?> createPlayer(@RequestBody Player player) {
        try {
            System.out.println("Received player creation request: " + player);

            // Comprehensive validation
            if (player.getFname() == null || player.getFname().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "First name is required"));
            }
            if (player.getLname() == null || player.getLname().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Last name is required"));
            }
            if (player.getRole() == null || player.getRole().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Role is required"));
            }
            if (player.getCountry() == null || player.getCountry().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Country is required"));
            }

            // Validate role
            List<String> validRoles = Arrays.asList("Batsman", "Bowler", "All-rounder", "Wicketkeeper");
            if (!validRoles.contains(player.getRole())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid role. Must be one of: " + String.join(", ", validRoles)));
            }

            // Validate country
            List<String> validCountries = Arrays.asList("IND", "AUS", "ENG", "NZ", "SA", "PAK", "WI", "AFG", "BAN", "SL");
            if (!validCountries.contains(player.getCountry())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid country code. Must be one of: " + String.join(", ", validCountries)));
            }

            // Generate display name if not provided
            if (player.getDisplayName() == null || player.getDisplayName().trim().isEmpty()) {
                String generatedDisplayName = generateUniqueDisplayName(player.getFname(), player.getLname());
                player.setDisplayName(generatedDisplayName);
                System.out.println("Generated display name: " + generatedDisplayName);
            } else {
                // Check if display name already exists
                if (displayNameExists(player.getDisplayName())) {
                    return ResponseEntity.badRequest().body(Map.of("error", "Display name '" + player.getDisplayName() + "' is already taken"));
                }
            }

            Player savedPlayer = cricketService.savePlayer(player);
            System.out.println("Successfully created player: " + savedPlayer);
            return ResponseEntity.ok(savedPlayer);

        } catch (DataIntegrityViolationException e) {
            System.err.println("Unique constraint violation: " + e.getMessage());
            String errorMessage = extractUserFriendlyErrorMessage(e);
            return ResponseEntity.badRequest().body(Map.of("error", errorMessage));
        } catch (Exception e) {
            System.err.println("Error creating player: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", "Error creating player: " + e.getMessage()));
        }
    }

    // Get players with pagination and filtering
    @GetMapping("/players")
    public ResponseEntity<List<Player>> getAllPlayers(
            @RequestParam(required = false) String team,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String search) {
        try {
            List<Player> players = cricketService.getAllPlayers();
            
            // Apply filters if provided
            if (team != null && !team.isEmpty()) {
                players = players.stream()
                        .filter(p -> team != null && team.equalsIgnoreCase(p.getTeam()))
                        .toList();
            }
            
            if (role != null && !role.isEmpty()) {
                players = players.stream()
                        .filter(p -> role != null && role.equalsIgnoreCase(p.getRole()))
                        .toList();
            }
            
            if (search != null && !search.isEmpty()) {
                String searchLower = search.toLowerCase();
                players = players.stream()
                        .filter(p -> (p.getFname() != null && p.getFname().toLowerCase().contains(searchLower)) ||
                                   (p.getLname() != null && p.getLname().toLowerCase().contains(searchLower)) ||
                                   (p.getDisplayName() != null && p.getDisplayName().toLowerCase().contains(searchLower)))
                        .toList();
            }
            
            return ResponseEntity.ok(players);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Get player by ID
    @GetMapping("/players/{id}")
    public ResponseEntity<Player> getPlayerById(@PathVariable Long id) {
        try {
            Player player = cricketService.getPlayerById(id);
            return player != null ? ResponseEntity.ok(player) : ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Update player
    @PutMapping("/players/{id}")
    public ResponseEntity<?> updatePlayer(@PathVariable Long id, @RequestBody Player player) {
        try {
            player.setId(id);
            
            // If display name is being changed, check for uniqueness
            if (player.getDisplayName() != null) {
                Player existingPlayer = cricketService.getPlayerById(id);
                if (existingPlayer != null && !player.getDisplayName().equals(existingPlayer.getDisplayName())) {
                    // Display name is being changed, check if new one is unique
                    if (displayNameExists(player.getDisplayName())) {
                        return ResponseEntity.badRequest().body("This display name is already taken. Please choose a different one.");
                    }
                }
            }
            
            Player updatedPlayer = cricketService.savePlayer(player);
            return ResponseEntity.ok(updatedPlayer);
        } catch (DataIntegrityViolationException e) {
            System.err.println("Unique constraint violation while updating: " + e.getMessage());
            return ResponseEntity.badRequest().body("This display name is already taken. Please choose a different one.");
        } catch (Exception e) {
            System.err.println("Error updating player: " + e.getMessage());
            return ResponseEntity.badRequest().body("Error updating player: " + e.getMessage());
        }
    }

    // Delete player
    @DeleteMapping("/players/{id}")
    public ResponseEntity<?> deletePlayer(@PathVariable Long id) {
        try {
            boolean deleted = cricketService.deletePlayer(id);
            if (deleted) {
                return ResponseEntity.ok().body(Map.of("message", "Player deleted successfully"));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Player not found with id: " + id));
            }
        } catch (Exception e) {
            System.err.println("Error deleting player: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error deleting player: " + e.getMessage()));
        }
    }

    // Check if display name exists
    @GetMapping("/players/check-display-name")
    public ResponseEntity<?> checkDisplayName(@RequestParam String displayName) {
        try {
            boolean exists = displayNameExists(displayName);
            return ResponseEntity.ok(Map.of("exists", exists));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Get players by team name
    @GetMapping("/players/team/{teamName}")
    public ResponseEntity<List<Player>> getPlayersByTeam(@PathVariable String teamName) {
        try {
            List<Player> players = cricketService.getPlayersByTeam(teamName);
            return ResponseEntity.ok(players);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Enhanced search endpoint
    @GetMapping("/players/search")
    public ResponseEntity<List<Player>> searchPlayers(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String country,
            @RequestParam(required = false) String role) {
        try {
            List<Player> players = cricketService.getAllPlayers();
            
            // Apply filters
            if (name != null && !name.isEmpty()) {
                String nameLower = name.toLowerCase();
                players = players.stream()
                        .filter(p -> (p.getFname() != null && p.getFname().toLowerCase().contains(nameLower)) ||
                                   (p.getLname() != null && p.getLname().toLowerCase().contains(nameLower)) ||
                                   (p.getDisplayName() != null && p.getDisplayName().toLowerCase().contains(nameLower)))
                        .toList();
            }
            
            if (country != null && !country.isEmpty()) {
                players = players.stream()
                        .filter(p -> country != null && country.equalsIgnoreCase(p.getCountry()))
                        .toList();
            }
            
            if (role != null && !role.isEmpty()) {
                players = players.stream()
                        .filter(p -> role != null && role.equalsIgnoreCase(p.getRole()))
                        .toList();
            }
            
            return ResponseEntity.ok(players);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/players/countries")
    public ResponseEntity<List<String>> getPlayerCountries() {
        try {
            List<String> countries = Arrays.asList("IND", "AUS", "ENG", "NZ", "SA", "PAK", "WI", "AFG", "BAN", "SL");
            return ResponseEntity.ok(countries);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/players/roles")
    public ResponseEntity<List<String>> getPlayerRoles() {
        try {
            List<String> roles = Arrays.asList("Batsman", "Bowler", "All-rounder", "Wicketkeeper");
            return ResponseEntity.ok(roles);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Team Management Endpoints
    @PostMapping("/teams")
    public ResponseEntity<?> createTeam(@RequestBody Team team) {
        try {
            // Comprehensive validation
            if (team.getName() == null || team.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Team name is required"));
            }
            if (team.getShortName() == null || team.getShortName().trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Team short name is required"));
            }

            // Validate short name format (typically 2-4 characters)
            if (team.getShortName().length() < 2 || team.getShortName().length() > 4) {
                return ResponseEntity.badRequest().body(Map.of("error", "Team short name must be 2-4 characters long"));
            }

            Team savedTeam = cricketService.saveTeam(team);
            return ResponseEntity.ok(savedTeam);
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Team name or short name already exists"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Error creating team: " + e.getMessage()));
        }
    }

    @GetMapping("/teams")
    public ResponseEntity<List<Team>> getAllTeams() {
        try {
            List<Team> teams = cricketService.getAllTeams();
            return ResponseEntity.ok(teams);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/teams/{id}")
    public ResponseEntity<Team> getTeamById(@PathVariable Long id) {
        try {
            Team team = cricketService.getTeamById(id);
            return team != null ? ResponseEntity.ok(team) : ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/teams/{id}")
    public ResponseEntity<?> updateTeam(@PathVariable Long id, @RequestBody Team team) {
        try {
            team.setId(id);
            Team updatedTeam = cricketService.saveTeam(team);
            return ResponseEntity.ok(updatedTeam);
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body("Team name already exists");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error updating team: " + e.getMessage());
        }
    }

    @DeleteMapping("/teams/{id}")
    public ResponseEntity<?> deleteTeam(@PathVariable Long id) {
        try {
            boolean deleted = cricketService.deleteTeam(id);
            if (deleted) {
                return ResponseEntity.ok().body(Map.of("message", "Team deleted successfully"));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Team not found with id: " + id));
            }
        } catch (Exception e) {
            System.err.println("Error deleting team: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error deleting team: " + e.getMessage()));
        }
    }

    // Enhanced Team endpoints with player management
    @GetMapping("/teams/{id}/players")
    public ResponseEntity<List<Player>> getTeamPlayers(@PathVariable Long id) {
        try {
            Team team = cricketService.getTeamById(id);
            if (team == null) {
                return ResponseEntity.notFound().build();
            }
            List<Player> players = cricketService.getPlayersByTeam(team.getName());
            return ResponseEntity.ok(players);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/teams/{id}/players")
    public ResponseEntity<?> addPlayerToTeam(@PathVariable Long id, @RequestBody Player player) {
        try {
            Team team = cricketService.getTeamById(id);
            if (team == null) {
                return ResponseEntity.notFound().build();
            }
            player.setTeam(team.getName());
            // Set team entity relationship if the method exists
            try {
                player.getClass().getMethod("setTeamEntity", Team.class).invoke(player, team);
            } catch (NoSuchMethodException e) {
                // Method doesn't exist, which is fine - continue without it
                System.out.println("setTeamEntity method not found, continuing without it");
            }
            Player savedPlayer = cricketService.savePlayer(player);
            return ResponseEntity.ok(savedPlayer);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error adding player to team: " + e.getMessage());
        }
    }

    @PutMapping("/teams/{teamId}/players/{playerId}")
    public ResponseEntity<?> updateTeamPlayer(@PathVariable Long teamId, @PathVariable Long playerId, @RequestBody Player player) {
        try {
            Team team = cricketService.getTeamById(teamId);
            if (team == null) {
                return ResponseEntity.notFound().build();
            }
            player.setId(playerId);
            player.setTeam(team.getName());
            // Set team entity relationship if the method exists
            try {
                player.getClass().getMethod("setTeamEntity", Team.class).invoke(player, team);
            } catch (NoSuchMethodException e) {
                // Method doesn't exist, which is fine - continue without it
                System.out.println("setTeamEntity method not found, continuing without it");
            }
            Player updatedPlayer = cricketService.savePlayer(player);
            return ResponseEntity.ok(updatedPlayer);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error updating player: " + e.getMessage());
        }
    }

    @DeleteMapping("/teams/{teamId}/players/{playerId}")
    public ResponseEntity<?> removePlayerFromTeam(@PathVariable Long teamId, @PathVariable Long playerId) {
        try {
            boolean deleted = cricketService.deletePlayer(playerId);
            if (deleted) {
                return ResponseEntity.ok().body(Map.of("message", "Player removed from team successfully"));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Player not found with id: " + playerId));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error removing player: " + e.getMessage()));
        }
    }

    // Search teams endpoint
    @GetMapping("/teams/search")
    public ResponseEntity<List<Team>> searchTeams(@RequestParam String query) {
        try {
            List<Team> teams = cricketService.searchTeams(query);
            return ResponseEntity.ok(teams);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Get all teams with players
    @GetMapping("/teams/with-players")
    public ResponseEntity<List<Team>> getAllTeamsWithPlayers() {
        try {
            List<Team> teams = cricketService.getAllTeams();
            // Eagerly fetch players for each team
            for (Team team : teams) {
                List<Player> players = cricketService.getPlayersByTeam(team.getName());
                // Set players if the method exists
                try {
                    team.getClass().getMethod("setPlayers", List.class).invoke(team, players);
                } catch (NoSuchMethodException e) {
                    // Method doesn't exist, which is fine - continue without it
                    System.out.println("setPlayers method not found, continuing without it");
                }
            }
            return ResponseEntity.ok(teams);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Match Management Endpoints
//    @PostMapping("/matches")
//    public ResponseEntity<?> createMatch(@RequestBody CricketMatch match) {
//        try {
//            CricketMatch savedMatch = cricketService.saveMatch(match);
//            return ResponseEntity.ok(savedMatch);
//        } catch (Exception e) {
//            return ResponseEntity.badRequest().body(Map.of("error", "Error creating match: " + e.getMessage()));
//        }
//    }

    @PostMapping("/matches")
    public ResponseEntity<?> createMatch(@RequestBody CricketMatchDTO req){
        try {
            return new ResponseEntity<>(cricketService.createMatch(req),HttpStatus.CREATED);
        }
        catch (Exception e){
            e.printStackTrace();
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/matches")
    public ResponseEntity<List<CricketMatch>> getAllMatches() {
        try {
            List<CricketMatch> matches = cricketService.getAllMatches();
            return ResponseEntity.ok(matches);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/matches/{id}")
    public ResponseEntity<CricketMatch> getMatchById(@PathVariable Long id) {
        try {
            CricketMatch match = cricketService.getMatchById(id);
            return match != null ? ResponseEntity.ok(match) : ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/matches/{id}")
    public ResponseEntity<?> updateMatch(@PathVariable Long id, @RequestBody CricketMatch match) {
        try {
            match.setId(id);
            CricketMatch updatedMatch = cricketService.saveMatch(match);
            return ResponseEntity.ok(updatedMatch);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error updating match: " + e.getMessage());
        }
    }

    @DeleteMapping("/matches/{id}")
    public ResponseEntity<?> deleteMatch(@PathVariable Long id) {
        try {
            boolean deleted = cricketService.deleteMatch(id);
            if (deleted) {
                return ResponseEntity.ok().body(Map.of("message", "Match deleted successfully"));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Match not found with id: " + id));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error deleting match: " + e.getMessage()));
        }
    }

    // Ball-by-ball Data Endpoints
    @PostMapping("/matches/{matchId}/balls")
    public ResponseEntity<?> addBallByBall(@PathVariable Long matchId, @RequestBody BallByBall ball) {
        try {
            BallByBall savedBall = cricketService.saveBallByBall(matchId, ball);
            return ResponseEntity.ok(savedBall);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Error adding ball data: " + e.getMessage()));
        }
    }

    @GetMapping("/matches/{matchId}/balls")
    public ResponseEntity<List<BallByBallResponseDTO>> getBallByBallData(@PathVariable Long matchId) {
        try {
            List<BallByBallResponseDTO> balls = cricketService.getBallByBallDataDTO(matchId);
            return ResponseEntity.ok(balls);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping("/matches/deleteBall/{ballId}")
    public ResponseEntity<?> deleteBallFromBallByBall(@PathVariable Long ballId){
        cricketService.deleteBallFromBallByBall(ballId);
        return ResponseEntity.ok(Map.of("message", "Ball deleted Successfully"));
    }

    @PutMapping("/matches/{matchId}/balls/{ballId}")
    public ResponseEntity<?> editBall(@PathVariable Long matchId, @PathVariable Long ballId, @RequestBody UpdateballRequest req){
        return ResponseEntity.ok(cricketService.updateball(matchId, ballId, req));
    }

    // Switch innings
    @PostMapping("/matches/{matchId}/switch-innings")
    public ResponseEntity<?> switchInnings(@PathVariable Long matchId){
        return ResponseEntity.ok(cricketService.switchInnings(matchId));
    }


    // Partnership Analysis Endpoint
    @GetMapping("/matches/{matchId}/partnerships")
    public ResponseEntity<List<PartnershipData>> getPartnershipAnalysis(@PathVariable Long matchId) {
        try {
            List<PartnershipData> partnerships = cricketService.getPartnershipAnalysis(matchId);
            return ResponseEntity.ok(partnerships);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Run Rate Analysis Endpoint
    @GetMapping("/matches/{matchId}/runrate")
    public ResponseEntity<List<RunRateData>> getRunRateAnalysis(@PathVariable Long matchId) {
        try {
            List<RunRateData> runRate = cricketService.getRunRateAnalysis(matchId);
            return new ResponseEntity<>(cricketService.getRunRateAnalysis(matchId), HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Enhanced match operations
    @PostMapping("/matches/{matchId}/start")
    public ResponseEntity<?> startMatch(
            @PathVariable Long matchId,
            @RequestParam Long tossWinnerId,
            @RequestParam String tossDecision) {
        try {
            CricketMatch match = cricketService.startMatch(matchId, tossWinnerId, tossDecision);
            return ResponseEntity.ok(match);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // UPDATED: Now using shared DTO
    @PostMapping("/matches/{matchId}/ball")
    public ResponseEntity<?> addBall(
            @PathVariable Long matchId,
            @RequestBody BallDeliveryRequest delivery) {
        try {
            BallByBall ball = cricketService.addBall(matchId, delivery);
            return ResponseEntity.ok(ball);
        } catch (RuntimeException e) {
            e.printStackTrace();;
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/matches/{matchId}/commentary")
    public ResponseEntity<List<BallByBall>> getMatchCommentary(@PathVariable Long matchId) {
        try {
            List<BallByBall> commentary = cricketService.getMatchCommentary(matchId);
            return ResponseEntity.ok(commentary);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/matches/{matchId}/scorecard")
    public ResponseEntity<?> getMatchScorecard(@PathVariable Long matchId) {
        try {
            Object scorecard = cricketService.getMatchScorecard(matchId);
            return ResponseEntity.ok(scorecard);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/matches/{matchId}/complete")
    public ResponseEntity<?> completeMatch(@PathVariable Long matchId) {
        try {
            CricketMatch match = cricketService.getMatchById(matchId);
            if (match == null) {
                return ResponseEntity.notFound().build();
            }
            CricketMatch completedMatch = cricketService.completeMatch(match);
            return ResponseEntity.ok(completedMatch);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Additional match endpoints
    @GetMapping("/matches/live")
    public ResponseEntity<List<LiveMatchDTO>> getLiveMatches() {

        List<LiveMatchDTO> liveMatches =
                cricketService.getAllMatches().stream()
                        .filter(m -> "LIVE".equals(m.getMatchStatus()))
                        .map(m -> new LiveMatchDTO(
                                m.getId(),
                                m.getTeam1().getName(),
                                m.getTeam2().getName(),
                                m.getMatchDate()
                        ))
                        .toList();

        return ResponseEntity.ok(liveMatches);
    }

    @GetMapping("/matches/completed")
    public ResponseEntity<List<CricketMatch>> getCompletedMatches() {
        try {
            List<CricketMatch> completedMatches = cricketService.getAllMatches().stream()
                    .filter(m -> "COMPLETED".equals(m.getMatchStatus()))
                    .toList();
            return ResponseEntity.ok(completedMatches);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/matches/team/{teamName}")
    public ResponseEntity<List<CricketMatch>> getMatchesByTeam(@PathVariable String teamName) {
        try {
            List<CricketMatch> matches = cricketService.getMatchesByTeam(teamName);
            return ResponseEntity.ok(matches);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Player performance endpoint
    @GetMapping("/matches/{matchId}/players/{playerId}/performance")
    public ResponseEntity<?> getPlayerPerformance(@PathVariable Long matchId, @PathVariable Long playerId) {
        try {
            Object performance = cricketService.getPlayerPerformance(matchId, playerId);
            return ResponseEntity.ok(performance);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Bowler Summary
    @GetMapping("/matches/{matchId}/bowler-summary")
    public ResponseEntity<List<BowlingSummaryDTO>> getBowlerSummary(@PathVariable Long matchId){
        return ResponseEntity.ok(cricketService.getBowlingSummary(matchId));
    }

    // Report Generation Endpoints
    @GetMapping("/matches/{matchId}/report/pdf")
    public ResponseEntity<byte[]> generatePdfReport(@PathVariable Long matchId) {
        try {
            byte[] pdfBytes = reportService.generateMatchPdfReport(matchId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", 
                "match-report-" + matchId + ".pdf");
            headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
                    
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/matches/{matchId}/report/excel")
    public ResponseEntity<byte[]> generateExcelReport(@PathVariable Long matchId) {
        try {
            byte[] excelBytes = reportService.generateMatchExcelReport(matchId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", 
                "match-report-" + matchId + ".xlsx");
            headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelBytes);
                    
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/matches/{matchId}/report/csv")
    public ResponseEntity<byte[]> generateCsvReport(@PathVariable Long matchId) {
        try {
            byte[] csvBytes = reportService.generateMatchCsvReport(matchId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.TEXT_PLAIN);
            headers.setContentDispositionFormData("attachment", 
                "match-report-" + matchId + ".csv");
            headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(csvBytes);
                    
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // Field Position Endpoints
    @PostMapping("/field-position")
    public ResponseEntity<?> calculateFieldPosition(@RequestBody FieldPositionRequest request) {
        try {
            FieldPositionDTO result = fieldPositionService.calculateFieldPosition(request);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Error calculating field position: " + e.getMessage()));
        }
    }

    @PostMapping("/field-position/movement")
    public ResponseEntity<?> calculateFieldPositionMovement(@RequestBody FieldPositionMovementDTO movement) {
        try {
            FieldPositionMovementDTO result = fieldPositionService.calculateFieldPositionMovement(movement);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Error calculating field position movement: " + e.getMessage()));
        }
    }

    @PostMapping("/field-position-movements")
    public ResponseEntity<?> savePosition(@RequestBody FieldPositionMovementDTO dto){
        try{
            fieldPositionService.savePositionMovement(dto);
            return ResponseEntity.ok().build();
        }
        catch (Exception e){
            return ResponseEntity.badRequest().body(Map.of("error", "Error processing ball delivery: " + e.getMessage()));
        }
    }

    // Ball Delivery Endpoints
    @PostMapping("matches/{matchId}/ball-delivery")
    public ResponseEntity<?> processBallDelivery(@PathVariable Long matchId, @RequestBody BallDeliveryRequest delivery) {
        try {
            BallByBall ball = cricketService.addBall(matchId, delivery); // Using 0L as placeholder matchId
            return ResponseEntity.ok(ball);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Error processing ball delivery: " + e.getMessage()));
        }
    }

    // Fielding Scenario Endpoints
    @PostMapping("/matches/fielding-scenario")
    public ResponseEntity<?> analyzeFieldingScenario(@RequestBody FieldingScenarioRequest scenario) {
        try {
            Object analysis = fieldPositionService.analyzeFieldingScenario(scenario);
            return ResponseEntity.ok(analysis);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Error analyzing fielding scenario: " + e.getMessage()));
        }
    }

    @GetMapping("/analysis/recommendations")
    public ResponseEntity<List<FieldRecommendationDTO>> getFieldingAnalysis(@RequestParam double over){
        return new ResponseEntity<>(fieldPositionService.getRecommendation(over), HttpStatus.OK);
    }


    // Helper methods
    private String generateUniqueDisplayName(String firstName, String lastName) {
        String baseName = (firstName.substring(0, Math.min(2, firstName.length())) + 
                          lastName.substring(0, Math.min(2, lastName.length())))
                         .toLowerCase();
        
        String displayName = baseName;
        int counter = 1;
        
        while (displayNameExists(displayName) && counter < 100) {
            displayName = baseName + counter;
            counter++;
        }
        
        return displayName;
    }
    
    private boolean displayNameExists(String displayName) {
        try {
            List<Player> allPlayers = cricketService.getAllPlayers();
            return allPlayers.stream()
                    .anyMatch(player -> displayName.equals(player.getDisplayName()));
        } catch (Exception e) {
            return false;
        }
    }
    // Helper for DataIntegrityViolationException
    private String extractUserFriendlyErrorMessage(DataIntegrityViolationException e) {
        String message = e.getMessage();
        if (message != null && message.contains("constraint")) {
            return "Unique constraint violation. Please check your input.";
        }
        return "Data integrity violation.";
    }
}