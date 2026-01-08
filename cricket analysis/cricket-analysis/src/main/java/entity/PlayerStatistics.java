package entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity

@Table(name = "player_statistics")
public class PlayerStatistics {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "player_id")
    private Player player;
    
    @ManyToOne
    @JoinColumn(name = "match_id")
    private CricketMatch match;
    
    private Integer runsScored;
    private Integer ballsFaced;
    private Integer wicketsTaken;
    private Integer runsConceded;
    private Integer ballsBowled;
    private Integer fours;
    private Integer sixes;
    private Double strikeRate;
    private Double economyRate;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    // Constructors, Getters, Setters
    public PlayerStatistics() {
        this.createdAt = LocalDateTime.now();
    }
    
    // ... getters and setters ...
}