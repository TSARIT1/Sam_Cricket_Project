package dto;

import java.time.LocalDateTime;

public class FieldPositionDTO {
    private Long id;
    private Long matchId;
    private Long playerId;
    private String playerName;
    private String positionName;
    private String positionRole;
    private Double xCoordinate;
    private Double yCoordinate;
    private String fieldCircle;
    private String teamName;
    private Double overNumber;
    private Integer ballNumber;
    private LocalDateTime timestamp;
    private Boolean isActive;

    // Default constructor
    public FieldPositionDTO() {}

    // Constructor with all fields
    public FieldPositionDTO(Long id, Long matchId, Long playerId, String playerName, String positionName,
                           String positionRole, Double xCoordinate, Double yCoordinate, String fieldCircle,
                           String teamName, Double overNumber, Integer ballNumber, LocalDateTime timestamp,
                           Boolean isActive) {
        this.id = id;
        this.matchId = matchId;
        this.playerId = playerId;
        this.playerName = playerName;
        this.positionName = positionName;
        this.positionRole = positionRole;
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.fieldCircle = fieldCircle;
        this.teamName = teamName;
        this.overNumber = overNumber;
        this.ballNumber = ballNumber;
        this.timestamp = timestamp;
        this.isActive = isActive;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public Long getPlayerId() { return playerId; }
    public void setPlayerId(Long playerId) { this.playerId = playerId; }

    public String getPlayerName() { return playerName; }
    public void setPlayerName(String playerName) { this.playerName = playerName; }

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

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
