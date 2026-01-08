package entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity

@Table(name = "players")
public class Player {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "first_name", nullable = false)
    private String firstName;
    
    @Column(name = "last_name", nullable = false)
    private String lastName;
    
    @Column(name = "display_name", unique = true)
    private String displayName;
    
    @Column(name = "age")
    private Integer age;
    
    @Column(name = "team")
    private String team;
    
    @Column(name = "role")
    private String role;
    
    @Column(name = "country")
    private String country;
    
    @Column(name = "batting_style")
    private String battingStyle;
    
    @Column(name = "bowling_style")
    private String bowlingStyle;
    
    @Column(name = "matches_played")
    private Integer matchesPlayed = 0;
    
    @Column(name = "total_runs")
    private Integer totalRuns = 0;
    
    @Column(name = "total_wickets")
    private Integer totalWickets = 0;
    
    @Column(name = "batting_average")
    private Double battingAverage = 0.0;
    
    @Column(name = "strike_rate")
    private Double strikeRate = 0.0;
    
    @Column(name = "bowling_average")
    private Double bowlingAverage = 0.0;
    
    @Column(name = "economy_rate")
    private Double economyRate = 0.0;
    
    @Column(name = "jersey_number")
    private Integer jerseyNumber;
    
    @Column(name = "image_url")
    private String imageUrl;
    
    @Column(name = "is_international")
    private Boolean isInternational = false;
    
    @Column(name = "hometown")
    private String hometown;
    
    @Column(name = "batting_hand")
    private String battingHand;
    
    @Column(name = "bowling_arm")
    private String bowlingArm;
    
    // Team relationship
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id")
    @JsonIgnore
    private Team teamEntity;
    
    // Constructors
    public Player() {}
    
    // FIXED: Simplified constructor with proper parameter names
    public Player(String firstName, String lastName, String displayName, Integer age, 
                  String country, String role, String bowlingStyle, String battingStyle) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.displayName = displayName;
        this.age = age;
        this.country = country;
        this.role = role;
        this.bowlingStyle = bowlingStyle;
        this.battingStyle = battingStyle;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    
    public String getTeam() { return team; }
    public void setTeam(String team) { this.team = team; }
    
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    
    public String getBattingStyle() { return battingStyle; }
    public void setBattingStyle(String battingStyle) { this.battingStyle = battingStyle; }
    
    public String getBowlingStyle() { return bowlingStyle; }
    public void setBowlingStyle(String bowlingStyle) { this.bowlingStyle = bowlingStyle; }
    
    public Integer getMatchesPlayed() { return matchesPlayed; }
    public void setMatchesPlayed(Integer matchesPlayed) { this.matchesPlayed = matchesPlayed; }
    
    public Integer getTotalRuns() { return totalRuns; }
    public void setTotalRuns(Integer totalRuns) { this.totalRuns = totalRuns; }
    
    public Integer getTotalWickets() { return totalWickets; }
    public void setTotalWickets(Integer totalWickets) { this.totalWickets = totalWickets; }
    
    public Double getBattingAverage() { return battingAverage; }
    public void setBattingAverage(Double battingAverage) { this.battingAverage = battingAverage; }
    
    public Double getStrikeRate() { return strikeRate; }
    public void setStrikeRate(Double strikeRate) { this.strikeRate = strikeRate; }
    
    public Double getBowlingAverage() { return bowlingAverage; }
    public void setBowlingAverage(Double bowlingAverage) { this.bowlingAverage = bowlingAverage; }
    
    public Double getEconomyRate() { return economyRate; }
    public void setEconomyRate(Double economyRate) { this.economyRate = economyRate; }
    
    public Integer getJerseyNumber() { return jerseyNumber; }
    public void setJerseyNumber(Integer jerseyNumber) { this.jerseyNumber = jerseyNumber; }
    
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    
    public Boolean getIsInternational() { return isInternational; }
    public void setIsInternational(Boolean isInternational) { this.isInternational = isInternational; }
    
    public String getHometown() { return hometown; }
    public void setHometown(String hometown) { this.hometown = hometown; }
    
    public String getBattingHand() { return battingHand; }
    public void setBattingHand(String battingHand) { this.battingHand = battingHand; }
    
    public String getBowlingArm() { return bowlingArm; }
    public void setBowlingArm(String bowlingArm) { this.bowlingArm = bowlingArm; }
    
    public Team getTeamEntity() { return teamEntity; }
    public void setTeamEntity(Team teamEntity) { this.teamEntity = teamEntity; }
    
    // FIXED: Added missing getters for Main.java compatibility
    public String getFname() { return firstName; }
    public void setFname(String fname) { this.firstName = fname; }
    
    public String getLname() { return lastName; }
    public void setLname(String lname) { this.lastName = lname; }
    
    @Override
    public String toString() {
        return "Player{" +
                "id=" + id +
                ", firstName='" + firstName + '\'' +
                ", lastName='" + lastName + '\'' +
                ", displayName='" + displayName + '\'' +
                ", age=" + age +
                ", team='" + team + '\'' +
                ", role='" + role + '\'' +
                ", country='" + country + '\'' +
                ", matchesPlayed=" + matchesPlayed +
                ", totalRuns=" + totalRuns +
                ", totalWickets=" + totalWickets +
                '}';
    }
}