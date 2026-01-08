package entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity

@Table(name = "field_positions")
public class FieldPosition {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private CricketMatch match;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id", nullable = false)
    private Player player;

    @Column(name = "position_name", nullable = false)
    private String positionName;

    @Column(name = "position_role")
    private String positionRole;

    @Column(name = "x_coordinate")
    private Double xCoordinate;

    @Column(name = "y_coordinate")
    private Double yCoordinate;

    @Column(name = "field_circle")
    private String fieldCircle;

    @Column(name = "team_name")
    private String teamName;

    @Column(name = "over_number")
    private Double overNumber;

    @Column(name = "ball_number")
    private Integer ballNumber;

    @Column(name = "timestamp")
    private LocalDateTime timestamp;

    @Column(name = "is_active")
    private Boolean isActive = true;

    // Constructors
    public FieldPosition() {
        this.timestamp = LocalDateTime.now();
    }

    public FieldPosition(CricketMatch match, Player player, String positionName, 
                        String positionRole, Double xCoordinate, Double yCoordinate, 
                        String fieldCircle, String teamName, Double overNumber) {
        this();
        this.match = match;
        this.player = player;
        this.positionName = positionName;
        this.positionRole = positionRole;
        this.xCoordinate = xCoordinate;
        this.yCoordinate = yCoordinate;
        this.fieldCircle = fieldCircle;
        this.teamName = teamName;
        this.overNumber = overNumber;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public CricketMatch getMatch() { return match; }
    public void setMatch(CricketMatch match) { this.match = match; }

    public Player getPlayer() { return player; }
    public void setPlayer(Player player) { this.player = player; }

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