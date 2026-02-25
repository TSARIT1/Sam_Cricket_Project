package dto;

public class FieldingScenarioRequest {
    private Long matchId;
    private String fieldingScenario; // powerplay, middleOvers, deathOvers, testMatch
    private Double overNumber;

    // Default constructor
    public FieldingScenarioRequest() {}

    // Constructor with all fields
    public FieldingScenarioRequest(Long matchId, String fieldingScenario, Double overNumber) {
        this.matchId = matchId;
        this.fieldingScenario = fieldingScenario;
        this.overNumber = overNumber;
    }

    // Getters and Setters
    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public String getFieldingScenario() { return fieldingScenario; }
    public void setFieldingScenario(String fieldingScenario) { this.fieldingScenario = fieldingScenario; }

    public Double getOverNumber() { return overNumber; }
    public void setOverNumber(Double overNumber) { this.overNumber = overNumber; }
}
