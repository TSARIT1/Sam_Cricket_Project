package dto;

public class FieldPositionRequest {
    private Long matchId;
    private Long playerId;
    private String positionName;
    private String positionRole;
    private Double xCoordinate;
    private Double yCoordinate;
    private String fieldCircle;
    private String teamName;
    private Double overNumber;
    private Integer ballNumber;

    // Default constructor
    public FieldPositionRequest() {}

    // Constructor with all fields
    public FieldPositionRequest(Long matchId, Long playerId, String positionName, String positionRole,
                               Double xCoordinate, Double yCoordinate, String fieldCircle, String teamName,
                               Double overNumber, Integer ballNumber) {
        this.matchId = matchId;
        this.playerId = playerId;
        this.positionName = positionName;
        this.positionRole = positionRole;
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.fieldCircle = fieldCircle;
        this.teamName = teamName;
        this.overNumber = overNumber;
        this.ballNumber = ballNumber;
    }

    // Getters and Setters
    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public Long getPlayerId() { return playerId; }
    public void setPlayerId(Long playerId) { this.playerId = playerId; }

    public String getPositionName() { return positionName; }
    public void setPositionName(String positionName) { this.positionName = positionName; }

    public String getPositionRole() { return positionRole; }
    public void setPositionRole(String positionRole) { this.positionRole = positionRole; }

    public Double getXCoordinate() { return xCoordinate; }
    public void setXCoordinate(Double xCoordinate) { this.xCoordinate = xCoordinate; }

    public Double getYCoordinate() { return yCoordinate; }
    public void setYCoordinate(Double yCoordinate) { this.yCoordinate = yCoordinate; }

    public String getFieldCircle() { return fieldCircle; }
    public void setFieldCircle(String fieldCircle) { this.fieldCircle = fieldCircle; }

    public String getTeamName() { return teamName; }
    public void setTeamName(String teamName) { this.teamName = teamName; }

    public Double getOverNumber() { return overNumber; }
    public void setOverNumber(Double overNumber) { this.overNumber = overNumber; }

    public Integer getBallNumber() { return ballNumber; }
    public void setBallNumber(Integer ballNumber) { this.ballNumber = ballNumber; }
}
