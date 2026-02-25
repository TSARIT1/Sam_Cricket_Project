package entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity

@Table(name = "teams")
public class Team {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "name", nullable = false, unique = true)
    private String name;
    
    @Column(name = "short_name", nullable = false, unique = true)
    private String shortName;
    
    @Column(name = "flag_emoji")
    private String flagEmoji;
    
    @Column(name = "captain")
    private String captain;
    
    @Column(name = "coach")
    private String coach;
    
    @Column(name = "ranking")
    private Integer ranking;
    
    @Column(name = "total_matches")
    private Integer totalMatches = 0;
    
    @Column(name = "wins")
    private Integer wins = 0;
    
    @Column(name = "losses")
    private Integer losses = 0;
    
    @Column(name = "draws")
    private Integer draws = 0;
    
    @Column(name = "win_percentage")
    private Double winPercentage = 0.0;
    
    @Column(name = "primary_color")
    private String primaryColor;
    
    @Column(name = "recent_form")
    private String recentForm;
    
    @OneToMany(mappedBy = "teamEntity", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Player> players = new ArrayList<>();

    @OneToMany(mappedBy = "team", fetch = FetchType.EAGER)
    private List<Player> player;
    
    // Constructors
    public Team() {}
    
    public Team(String name, String shortName) {
        this.name = name;
        this.shortName = shortName;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getShortName() { return shortName; }
    public void setShortName(String shortName) { this.shortName = shortName; }
    
    public String getFlagEmoji() { return flagEmoji; }
    public void setFlagEmoji(String flagEmoji) { this.flagEmoji = flagEmoji; }
    
    public String getCaptain() { return captain; }
    public void setCaptain(String captain) { this.captain = captain; }
    
    public String getCoach() { return coach; }
    public void setCoach(String coach) { this.coach = coach; }
    
    public Integer getRanking() { return ranking; }
    public void setRanking(Integer ranking) { this.ranking = ranking; }
    
    public Integer getTotalMatches() { return totalMatches; }
    public void setTotalMatches(Integer totalMatches) { this.totalMatches = totalMatches; }
    
    public Integer getWins() { return wins; }
    public void setWins(Integer wins) { this.wins = wins; }
    
    public Integer getLosses() { return losses; }
    public void setLosses(Integer losses) { this.losses = losses; }
    
    public Integer getDraws() { return draws; }
    public void setDraws(Integer draws) { this.draws = draws; }
    
    public Double getWinPercentage() { return winPercentage; }
    public void setWinPercentage(Double winPercentage) { this.winPercentage = winPercentage; }
    
    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }
    
    public String getRecentForm() { return recentForm; }
    public void setRecentForm(String recentForm) { this.recentForm = recentForm; }
    
    public List<Player> getPlayers() { return players; }
    public void setPlayers(List<Player> players) { this.players = players; }
    
    // Helper methods
    public void addPlayer(Player player) {
        players.add(player);
        player.setTeamEntity(this);
    }
    
    public void removePlayer(Player player) {
        players.remove(player);
        player.setTeamEntity(null);
    }
    
    @Override
    public String toString() {
        return "Team{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", shortName='" + shortName + '\'' +
                ", ranking=" + ranking +
                ", wins=" + wins +
                ", losses=" + losses +
                ", winPercentage=" + winPercentage +
                '}';
    }
}