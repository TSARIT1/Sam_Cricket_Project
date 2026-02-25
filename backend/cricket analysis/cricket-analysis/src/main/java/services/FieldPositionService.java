package services;

import dto.*;
import entity.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import repository.FieldPositionRepository;
import repository.FieldPositionMovementRepository;
import repository.CricketMatchRepository;
import repository.PlayerRepository;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class FieldPositionService {

    @Autowired
    private FieldPositionRepository fieldPositionRepository;

    @Autowired
    private FieldPositionMovementRepository fieldPositionMovementRepository;

    @Autowired
    private CricketMatchRepository matchRepository;

    @Autowired
    private PlayerRepository playerRepository;

    @Autowired
    private CricketService cricketService;

    // Field position scenarios data
    private final Map<String, List<FieldPositionTemplate>> fieldScenarios = createFieldScenarios();

    private Map<String, List<FieldPositionTemplate>> createFieldScenarios() {
        Map<String, List<FieldPositionTemplate>> scenarios = new HashMap<>();
        
        scenarios.put("powerplay", Arrays.asList(
            new FieldPositionTemplate("WK", "Wicketkeeper", 50.0, 5.0, "inner"),
            new FieldPositionTemplate("SLIP", "Slip", 45.0, 15.0, "inner"),
            new FieldPositionTemplate("GULLY", "Gully", 55.0, 18.0, "inner"),
            new FieldPositionTemplate("POINT", "Point", 75.0, 30.0, "inner"),
            new FieldPositionTemplate("COVER", "Cover", 60.0, 35.0, "inner"),
            new FieldPositionTemplate("MID-OFF", "Mid-off", 45.0, 40.0, "inner"),
            new FieldPositionTemplate("MID-ON", "Mid-on", 55.0, 45.0, "inner"),
            new FieldPositionTemplate("MID-WKT", "Mid-wicket", 65.0, 50.0, "inner"),
            new FieldPositionTemplate("SQUARE", "Square Leg", 35.0, 55.0, "inner"),
            new FieldPositionTemplate("FINE-LEG", "Fine Leg", 25.0, 40.0, "inner"),
            new FieldPositionTemplate("THIRD-MAN", "Third Man", 80.0, 10.0, "outer"),
            new FieldPositionTemplate("LONG-OFF", "Long Off", 40.0, 80.0, "outer")
        ));
        
        scenarios.put("middleOvers", Arrays.asList(
            new FieldPositionTemplate("WK", "Wicketkeeper", 50.0, 5.0, "inner"),
            new FieldPositionTemplate("SLIP", "Slip", 48.0, 12.0, "inner"),
            new FieldPositionTemplate("POINT", "Point", 70.0, 25.0, "inner"),
            new FieldPositionTemplate("COVER", "Cover", 60.0, 30.0, "inner"),
            new FieldPositionTemplate("EXTRA", "Extra Cover", 50.0, 35.0, "inner"),
            new FieldPositionTemplate("MID-OFF", "Mid-off", 40.0, 40.0, "inner"),
            new FieldPositionTemplate("MID-ON", "Mid-on", 60.0, 45.0, "inner"),
            new FieldPositionTemplate("MID-WKT", "Mid-wicket", 65.0, 50.0, "inner"),
            new FieldPositionTemplate("SQUARE", "Square Leg", 35.0, 55.0, "inner"),
            new FieldPositionTemplate("DEEP", "Deep Square", 25.0, 70.0, "outer"),
            new FieldPositionTemplate("LONG-ON", "Long On", 45.0, 85.0, "outer"),
            new FieldPositionTemplate("LONG-OFF", "Long Off", 55.0, 85.0, "outer")
        ));
        
        scenarios.put("deathOvers", Arrays.asList(
            new FieldPositionTemplate("WK", "Wicketkeeper", 50.0, 5.0, "inner"),
            new FieldPositionTemplate("SHORT", "Short Fine", 52.0, 15.0, "inner"),
            new FieldPositionTemplate("POINT", "Point", 72.0, 20.0, "inner"),
            new FieldPositionTemplate("COVER", "Cover", 65.0, 25.0, "inner"),
            new FieldPositionTemplate("MID-OFF", "Mid-off", 45.0, 30.0, "inner"),
            new FieldPositionTemplate("MID-ON", "Mid-on", 55.0, 35.0, "inner"),
            new FieldPositionTemplate("MID-WKT", "Mid-wicket", 60.0, 40.0, "inner"),
            new FieldPositionTemplate("SQUARE", "Square Leg", 40.0, 45.0, "inner"),
            new FieldPositionTemplate("DEEP", "Deep Mid", 30.0, 75.0, "outer"),
            new FieldPositionTemplate("LONG-ON", "Long On", 40.0, 88.0, "outer"),
            new FieldPositionTemplate("LONG-OFF", "Long Off", 60.0, 88.0, "outer"),
            new FieldPositionTemplate("DEEP", "Deep Cover", 75.0, 80.0, "outer")
        ));
        
        return scenarios;
    }

    // Get current field positions for a match
    public List<FieldPositionDTO> getCurrentFieldPositions(Long matchId) {
        List<FieldPosition> positions = fieldPositionRepository.findByMatchIdAndIsActiveTrue(matchId);
        return positions.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    // Update field position for a player
    @Transactional
    public FieldPositionDTO updateFieldPosition(FieldPositionRequest request) {
        CricketMatch match = matchRepository.findById(request.getMatchId())
                .orElseThrow(() -> new RuntimeException("Match not found"));

        Player player = playerRepository.findById(request.getPlayerId())
                .orElseThrow(() -> new RuntimeException("Player not found"));

        // Deactivate current position if exists
        Optional<FieldPosition> existingPosition = fieldPositionRepository
                .findByMatchIdAndPlayerIdAndIsActiveTrue(request.getMatchId(), request.getPlayerId());
        
        existingPosition.ifPresent(position -> {
            position.setIsActive(false);
            fieldPositionRepository.save(position);
        });

        // Record movement if position changed
        if (existingPosition.isPresent() && 
            !existingPosition.get().getPositionName().equals(request.getPositionName())) {
            FieldPositionMovement movement = new FieldPositionMovement();
            movement.setMatch(match);
            movement.setPlayer(player);
            movement.setFromPosition(existingPosition.get().getPositionName());
            movement.setToPosition(request.getPositionName());
            movement.setOverNumber(request.getOverNumber());
            movement.setBallNumber(request.getBallNumber());
            movement.setMovementType("tactical");
            fieldPositionMovementRepository.save(movement);
        }

        // Create new position
        FieldPosition newPosition = new FieldPosition();
        newPosition.setMatch(match);
        newPosition.setPlayer(player);
        newPosition.setPositionName(request.getPositionName());
        newPosition.setPositionRole(request.getPositionRole());
        newPosition.setXCoordinate(request.getXCoordinate());
        newPosition.setYCoordinate(request.getYCoordinate());
        newPosition.setFieldCircle(request.getFieldCircle());
        newPosition.setTeamName(request.getTeamName());
        newPosition.setOverNumber(request.getOverNumber());
        newPosition.setBallNumber(request.getBallNumber());
        newPosition.setIsActive(true);

        FieldPosition savedPosition = fieldPositionRepository.save(newPosition);
        return convertToDTO(savedPosition);
    }

    // Apply fielding scenario to a match
    @Transactional
    public List<FieldPositionDTO> applyFieldingScenario(FieldingScenarioRequest request) {
        CricketMatch match = matchRepository.findById(request.getMatchId())
                .orElseThrow(() -> new RuntimeException("Match not found"));

        // Deactivate all current positions
        List<FieldPosition> currentPositions = fieldPositionRepository.findByMatchIdAndIsActiveTrue(request.getMatchId());
        currentPositions.forEach(position -> {
            position.setIsActive(false);
            fieldPositionRepository.save(position);
        });

        // Get team players
        String fieldingTeam = match.getFieldingTeam();
        List<Player> fieldingPlayers = cricketService.getPlayersByTeam(fieldingTeam);

        // Apply scenario positions
        List<FieldPositionTemplate> scenarioTemplates = fieldScenarios.get(request.getFieldingScenario());
        if (scenarioTemplates == null) {
            throw new RuntimeException("Invalid fielding scenario: " + request.getFieldingScenario());
        }

        List<FieldPositionDTO> result = new ArrayList<>();
        for (int i = 0; i < Math.min(scenarioTemplates.size(), fieldingPlayers.size()); i++) {
            FieldPositionTemplate template = scenarioTemplates.get(i);
            Player player = fieldingPlayers.get(i);

            FieldPosition position = new FieldPosition();
            position.setMatch(match);
            position.setPlayer(player);
            position.setPositionName(template.getName());
            position.setPositionRole(template.getRole());
            position.setXCoordinate(template.getX());
            position.setYCoordinate(template.getY());
            position.setFieldCircle(template.getCircle());
            position.setTeamName(fieldingTeam);
            position.setOverNumber(request.getOverNumber());
            position.setIsActive(true);

            FieldPosition savedPosition = fieldPositionRepository.save(position);
            result.add(convertToDTO(savedPosition));
        }

        // Update match fielding scenario
        match.setFieldingScenario(request.getFieldingScenario());
        matchRepository.save(match);

        return result;
    }

    // Get field position movements
    public List<FieldPositionMovementDTO> getFieldPositionMovements(Long matchId, Integer limit) {
        List<FieldPositionMovement> movements = fieldPositionMovementRepository
                .findByMatchIdOrderByTimestampDesc(matchId);
        if (limit != null && movements.size() > limit) {
            movements = movements.subList(0, limit);
        }
        return movements.stream().map(this::convertMovementToDTO).collect(Collectors.toList());
    }

    // Get fielding statistics
    public Map<String, Object> getFieldingStatistics(Long matchId) {
        int innerFielders = fieldPositionRepository.countActiveFieldersByCircle(matchId, "inner");
        int outerFielders = fieldPositionRepository.countActiveFieldersByCircle(matchId, "outer");
        int totalFielders = fieldPositionRepository.findByMatchIdAndIsActiveTrue(matchId).size();
        
        List<FieldPositionMovement> recentMovements = fieldPositionMovementRepository
                .findByMatchIdOrderByTimestampDesc(matchId);
        
        CricketMatch match = matchRepository.findById(matchId).orElse(null);
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("innerFielders", innerFielders);
        stats.put("outerFielders", outerFielders);
        stats.put("totalFielders", totalFielders);
        stats.put("positionChanges", recentMovements.size());
        stats.put("currentScenario", match != null ? match.getFieldingScenario() : "powerplay");
        stats.put("currentOver", match != null ? match.getCurrentOver() : 0.0);
        
        return stats;
    }

    // Helper methods
    private FieldPositionDTO convertToDTO(FieldPosition position) {
        FieldPositionDTO dto = new FieldPositionDTO();
        dto.setId(position.getId());
        dto.setMatchId(position.getMatch().getId());
        dto.setPlayerId(position.getPlayer().getId());
        dto.setPlayerName(position.getPlayer().getDisplayName());
        dto.setPositionName(position.getPositionName());
        dto.setPositionRole(position.getPositionRole());
        dto.setXCoordinate(position.getXCoordinate());
        dto.setYCoordinate(position.getYCoordinate());
        dto.setFieldCircle(position.getFieldCircle());
        dto.setTeamName(position.getTeamName());
        dto.setOverNumber(position.getOverNumber());
        dto.setBallNumber(position.getBallNumber());
        dto.setTimestamp(position.getTimestamp());
        dto.setIsActive(position.getIsActive());
        return dto;
    }

    private FieldPositionMovementDTO convertMovementToDTO(FieldPositionMovement movement) {
        FieldPositionMovementDTO dto = new FieldPositionMovementDTO();
        dto.setId(movement.getId());
        dto.setMatchId(movement.getMatch().getId());
        dto.setPlayerId(movement.getPlayer().getId());
        dto.setPlayerName(movement.getPlayer().getDisplayName());
        dto.setFromPosition(movement.getFromPosition());
        dto.setToPosition(movement.getToPosition());
        dto.setOverNumber(movement.getOverNumber());
        dto.setBallNumber(movement.getBallNumber());
        dto.setTimestamp(movement.getTimestamp());
        dto.setMovementType(movement.getMovementType());
        return dto;
    }

    // Calculate field position (wrapper around updateFieldPosition)
    public FieldPositionDTO calculateFieldPosition(FieldPositionRequest request) {
        return updateFieldPosition(request);
    }

    // Calculate field position movement
    public FieldPositionMovementDTO calculateFieldPositionMovement(FieldPositionMovementDTO movement) {
        CricketMatch match = matchRepository.findById(movement.getMatchId())
                .orElseThrow(() -> new RuntimeException("Match not found"));

        Player player = playerRepository.findById(movement.getPlayerId())
                .orElseThrow(() -> new RuntimeException("Player not found"));

        // Create movement record
        FieldPositionMovement fieldMovement = new FieldPositionMovement();
        fieldMovement.setMatch(match);
        fieldMovement.setPlayer(player);
        fieldMovement.setFromPosition(movement.getFromPosition());
        fieldMovement.setToPosition(movement.getToPosition());
        fieldMovement.setOverNumber(movement.getOverNumber());
        fieldMovement.setBallNumber(movement.getBallNumber());
        fieldMovement.setMovementType("calculated");

        FieldPositionMovement savedMovement = fieldPositionMovementRepository.save(fieldMovement);
        return convertMovementToDTO(savedMovement);
    }

    // Analyze fielding scenario (wrapper around applyFieldingScenario)
    public Object analyzeFieldingScenario(FieldingScenarioRequest scenario) {
        List<FieldPositionDTO> positions = applyFieldingScenario(scenario);

        // Return analysis result
        Map<String, Object> analysis = new HashMap<>();
        analysis.put("scenario", scenario.getFieldingScenario());
        analysis.put("positions", positions);
        analysis.put("totalPositions", positions.size());
        analysis.put("timestamp", LocalDateTime.now());

        return analysis;
    }

    public void savePositionMovement(FieldPositionMovementDTO dto){
        CricketMatch match = matchRepository.findById(dto.getMatchId())
                .orElseThrow(()-> new RuntimeException("Match not found"));

        Player player = playerRepository.findById(dto.getPlayerId())
                .orElseThrow(()-> new RuntimeException("Player not found"));

        FieldPositionMovement pos = new FieldPositionMovement();
        pos.setMatch(match);
        pos.setPlayer(player);
        pos.setFromPosition(dto.getFromPosition());
        pos.setToPosition(dto.getToPosition());
        pos.setBallNumber(dto.getBallNumber());
        pos.setOverNumber(dto.getOverNumber());
        pos.setMovementType(dto.getMovementType());
        pos.setTimestamp(dto.getTimestamp() != null ? dto.getTimestamp() : LocalDateTime.now());

        fieldPositionMovementRepository.save(pos);


    }

    // Template class for field positions
    private static class FieldPositionTemplate {
        private final String name;
        private final String role;
        private final Double x;
        private final Double y;
        private final String circle;

        public FieldPositionTemplate(String name, String role, Double x, Double y, String circle) {
            this.name = name;
            this.role = role;
            this.x = x;
            this.y = y;
            this.circle = circle;
        }

        public String getName() { return name; }
        public String getRole() { return role; }
        public Double getX() { return x; }
        public Double getY() { return y; }
        public String getCircle() { return circle; }
    }

    public List<FieldRecommendationDTO> getRecommendation(double over){
        List<FieldRecommendationDTO> list = new ArrayList<>();

        if(over < 1){
            list.add(new FieldRecommendationDTO(
                    "Fine Leg Fielder",
                    "Fine Leg",
                    "Square Leg",
                    "New batter - close catching chance"
            ));
            list.add(new FieldRecommendationDTO(
                    "Slip Fielder",
                    "Gully",
                    "Slip",
                    "Powerplay attacking setup"
            ));
        }
        else if(over >= 1){
            list.add(new FieldRecommendationDTO(
                    "Long On",
                    "Long On",
                    "Deep-Mid Wicket",
                    "Death over run protection"
            ));
        }
        return list;
    }
}
