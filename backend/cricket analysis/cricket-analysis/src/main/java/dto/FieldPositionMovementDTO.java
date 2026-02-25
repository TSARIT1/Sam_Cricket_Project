package dto;

import java.time.LocalDateTime;

public class FieldPositionMovementDTO {
    private Long id;
    private Long matchId;
    private Long playerId;
    private String playerName;
    private String fromPosition;
    private String toPosition;
    private Double overNumber;
    private Integer ballNumber;
    private LocalDateTime timestamp;
    private String movementType;

    // Default constructor
    public FieldPositionMovementDTO() {}

    // Constructor with all fields
    public FieldPositionMovementDTO(Long id, Long matchId, Long playerId, String playerName,
                                   String fromPosition, String toPosition, Double overNumber,
                                   Integer ballNumber, LocalDateTime timestamp, String movementType) {
        this.id = id;
        this.matchId = matchId;
        this.playerId = playerId;
        this.playerName = playerName;
        this.fromPosition = fromPosition;
        this.toPosition = toPosition;
        this.overNumber = overNumber;
        this.ballNumber = ballNumber;
        this.timestamp = timestamp;
        this.movementType = movementType;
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

    public String getFromPosition() { return fromPosition; }
    public void setFromPosition(String fromPosition) { this.fromPosition = fromPosition; }

    public String getToPosition() { return toPosition; }
    public void setToPosition(String toPosition) { this.toPosition = toPosition; }

    public Double getOverNumber() { return overNumber; }
    public void setOverNumber(Double overNumber) { this.overNumber = overNumber; }

    public Integer getBallNumber() { return ballNumber; }
    public void setBallNumber(Integer ballNumber) { this.ballNumber = ballNumber; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public String getMovementType() { return movementType; }
    public void setMovementType(String movementType) { this.movementType = movementType; }
}
