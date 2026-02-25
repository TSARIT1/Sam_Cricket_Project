package entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity

@Table(name = "cricket_matches")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class CricketMatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "match_type")
    private String matchType;

    @Column(name = "overs")
    private Integer overs;

    @Column(name = "venue")
    private String venue;

    @Column(name = "custom_match_type")
    private String customMatchType;

    @ManyToOne
    @JoinColumn(name = "team1_id")
    private Team team1;

    @ManyToOne
    @JoinColumn(name = "team2_id")
    private Team team2;

    @Column(name = "match_status")
    private String matchStatus = "SCHEDULED"; // SCHEDULED, TOSS, INNINGS1, INNINGS2, COMPLETED

    @Column(name = "match_date")
    private LocalDateTime matchDate;

    @ManyToOne
    @JoinColumn(name = "toss_winner_id")
    private Team tossWinner;

    @Column(name = "toss_decision")
    private String tossDecision;

    @ManyToOne
    @JoinColumn(name = "winning_team_id")
    private Team winningTeam;

    @Column(name = "match_result")
    private String matchResult;

    // 🆕 Added fields
    @Column(name = "batting_team")
    private String battingTeam;

    @Column(name = "fielding_team")
    private String fieldingTeam;

    // Innings statistics
    @Column(name = "team1_score")
    private Integer team1Score = 0;

    @Column(name = "team1_wickets")
    private Integer team1Wickets = 0;

    @Column(name = "team1_overs")
    private Double team1Overs = 0.0;

    @Column(name = "team2_score")
    private Integer team2Score = 0;

    @Column(name = "team2_wickets")
    private Integer team2Wickets = 0;

    @Column(name = "team2_overs")
    private Double team2Overs = 0.0;

    // Current match state
    @Column(name = "current_innings")
    private Integer currentInnings = 1;

    @Column(name = "current_over")
    private Integer currentOver = 0;

    @Column(name = "current_ball")
    private Integer currentBall = 0;

    @ManyToOne
    @JoinColumn(name = "striker_id")
    private Player striker;

    @ManyToOne
    @JoinColumn(name = "non_striker_id")
    private Player nonStriker;

    @ManyToOne
    @JoinColumn(name = "current_bowler_id")
    private Player currentBowler;

    @Column(name = "man_of_the_match")
    private String manOfTheMatch;

    // Match level details
    @Column(name = "match_level")
    private String matchLevel = "international";

    @Column(name = "team1_country")
    private String team1Country;

    @Column(name = "team1_state")
    private String team1State;

    @Column(name = "team2_country")
    private String team2Country;

    @Column(name = "team2_state")
    private String team2State;

    @Column(name = "team1_is_international")
    private Boolean team1IsInternational = true;

    @Column(name = "team2_is_international")
    private Boolean team2IsInternational = true;

    // Ball-by-ball tracking
    @OneToMany(mappedBy = "match", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    private List<BallByBall> ballByBall = new ArrayList<>();

    // Fielding and run tracking
    @Column(name = "unsaved_runs")
    private Integer unsavedRuns;

    @Column(name = "unsaved_event")
    private String unsavedEvent;

    @Column(name = "current_event")
    private String currentEvent;

    @Column(name = "runs")
    private Integer runs;

    @Column(name = "selected_fielder")
    private String selectedFielder;

    @Column(name = "custom_fielder")
    private String customFielder;

    @Column(name = "fielding_status")
    private String fieldingStatus;

    @Column(name = "saved_runs")
    private Integer savedRuns;

    @Column(name = "given_runs")
    private Integer givenRuns;

    // --- Frontend Dashboard Fields ---
    @Column(name = "score1")
    private String score1;

    @Column(name = "score2")
    private String score2;

    @Column(name = "overs1")
    private Double overs1;

    @Column(name = "overs2")
    private Double overs2;

    @Column(name = "run_rate1")
    private Double runRate1;

    @Column(name = "run_rate2")
    private Double runRate2;

    @Column(name = "status")
    private String status; // draft, live, completed, upcoming

    @ElementCollection
    @CollectionTable(name = "match_batsmen", joinColumns = @JoinColumn(name = "match_id"))
    @Column(name = "batsman")
    private List<String> currentBatsmen = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "match_recent_balls", joinColumns = @JoinColumn(name = "match_id"))
    @Column(name = "ball")
    private List<String> recentBalls = new ArrayList<>();

    @Column(name = "prediction")
    private Integer prediction;

    // Constructors
    public CricketMatch() {}

    public CricketMatch(String matchType, Integer overs, String venue, Team team1, Team team2) {
        this.matchType = matchType;
        this.overs = overs;
        this.venue = venue;
        this.team1 = team1;
        this.team2 = team2;
        this.matchDate = LocalDateTime.now();
        this.matchStatus = "SCHEDULED";
    }

    // ------------------- Business Logic -------------------

    public void startMatch(Team tossWinner, String tossDecision) {
        this.tossWinner = tossWinner;
        this.tossDecision = tossDecision;
        this.matchStatus = "INNINGS1";
        this.currentInnings = 1;
        this.currentOver = 0;
        this.currentBall = 0;
    }

    public void addRun(int runs) {
        if (currentInnings == 1) {
            team1Score += runs;
        } else {
            team2Score += runs;
        }
    }

    public void addWicket() {
        if (currentInnings == 1) {
            team1Wickets++;
        } else {
            team2Wickets++;
        }
    }

    public void completeOver() {
        if (currentBall == 6) {
            currentOver++;
            currentBall = 0;
            if (currentInnings == 1) {
                team1Overs = currentOver + (currentBall / 6.0);
            } else {
                team2Overs = currentOver + (currentBall / 6.0);
            }
        }
    }

    public boolean isMatchCompleted() {
        if (!"COMPLETED".equals(matchStatus)) {
            if (currentInnings == 2) {
                if (team2Wickets >= 10 || currentOver >= overs || team2Score > team1Score) {
                    return true;
                }
            }
        }
        return "COMPLETED".equals(matchStatus);
    }

    // ------------------- Getters and Setters -------------------

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMatchType() { return matchType; }
    public void setMatchType(String matchType) { this.matchType = matchType; }

    public Integer getOvers() { return overs; }
    public void setOvers(Integer overs) { this.overs = overs; }

    public String getVenue() { return venue; }
    public void setVenue(String venue) { this.venue = venue; }

    public String getCustomMatchType() { return customMatchType; }
    public void setCustomMatchType(String customMatchType) { this.customMatchType = customMatchType; }

    public Team getTeam1() { return team1; }
    public void setTeam1(Team team1) { this.team1 = team1; }

    public Team getTeam2() { return team2; }
    public void setTeam2(Team team2) { this.team2 = team2; }

    public String getMatchStatus() { return matchStatus; }
    public void setMatchStatus(String matchStatus) { this.matchStatus = matchStatus; }

    public LocalDateTime getMatchDate() { return matchDate; }
    public void setMatchDate(LocalDateTime matchDate) { this.matchDate = matchDate; }

    public Team getTossWinner() { return tossWinner; }
    public void setTossWinner(Team tossWinner) { this.tossWinner = tossWinner; }

    public String getTossDecision() { return tossDecision; }
    public void setTossDecision(String tossDecision) { this.tossDecision = tossDecision; }

    public Team getWinningTeam() { return winningTeam; }
    public void setWinningTeam(Team winningTeam) { this.winningTeam = winningTeam; }

    public String getMatchResult() { return matchResult; }
    public void setMatchResult(String matchResult) { this.matchResult = matchResult; }

    public String getBattingTeam() { return battingTeam; }
    public void setBattingTeam(String battingTeam) { this.battingTeam = battingTeam; }

    public String getFieldingTeam() { return fieldingTeam; }
    public void setFieldingTeam(String fieldingTeam) { this.fieldingTeam = fieldingTeam; }

    public Integer getTeam1Score() { return team1Score; }
    public void setTeam1Score(Integer team1Score) { this.team1Score = team1Score; }

    public Integer getTeam1Wickets() { return team1Wickets; }
    public void setTeam1Wickets(Integer team1Wickets) { this.team1Wickets = team1Wickets; }

    public Double getTeam1Overs() { return team1Overs; }
    public void setTeam1Overs(Double team1Overs) { this.team1Overs = team1Overs; }

    public Integer getTeam2Score() { return team2Score; }
    public void setTeam2Score(Integer team2Score) { this.team2Score = team2Score; }

    public Integer getTeam2Wickets() { return team2Wickets; }
    public void setTeam2Wickets(Integer team2Wickets) { this.team2Wickets = team2Wickets; }

    public Double getTeam2Overs() { return team2Overs; }
    public void setTeam2Overs(Double team2Overs) { this.team2Overs = team2Overs; }

    public Integer getCurrentInnings() { return currentInnings; }
    public void setCurrentInnings(Integer currentInnings) { this.currentInnings = currentInnings; }

    public Integer getCurrentOver() { return currentOver; }
    public void setCurrentOver(Integer currentOver) { this.currentOver = currentOver; }

    public Integer getCurrentBall() { return currentBall; }
    public void setCurrentBall(Integer currentBall) { this.currentBall = currentBall; }

    public Player getStriker() { return striker; }
    public void setStriker(Player striker) { this.striker = striker; }

    public Player getNonStriker() { return nonStriker; }
    public void setNonStriker(Player nonStriker) { this.nonStriker = nonStriker; }

    public Player getCurrentBowler() { return currentBowler; }
    public void setCurrentBowler(Player currentBowler) { this.currentBowler = currentBowler; }

    public String getManOfTheMatch() { return manOfTheMatch; }
    public void setManOfTheMatch(String manOfTheMatch) { this.manOfTheMatch = manOfTheMatch; }

    public String getMatchLevel() { return matchLevel; }
    public void setMatchLevel(String matchLevel) { this.matchLevel = matchLevel; }

    public String getTeam1Country() { return team1Country; }
    public void setTeam1Country(String team1Country) { this.team1Country = team1Country; }

    public String getTeam1State() { return team1State; }
    public void setTeam1State(String team1State) { this.team1State = team1State; }

    public String getTeam2Country() { return team2Country; }
    public void setTeam2Country(String team2Country) { this.team2Country = team2Country; }

    public String getTeam2State() { return team2State; }
    public void setTeam2State(String team2State) { this.team2State = team2State; }

    public Boolean getTeam1IsInternational() { return team1IsInternational; }
    public void setTeam1IsInternational(Boolean team1IsInternational) { this.team1IsInternational = team1IsInternational; }

    public Boolean getTeam2IsInternational() { return team2IsInternational; }
    public void setTeam2IsInternational(Boolean team2IsInternational) { this.team2IsInternational = team2IsInternational; }

    public List<BallByBall> getBallByBall() { return ballByBall; }
    public void setBallByBall(List<BallByBall> ballByBall) { this.ballByBall = ballByBall; }

    public Integer getUnsavedRuns() { return unsavedRuns; }
    public void setUnsavedRuns(Integer unsavedRuns) { this.unsavedRuns = unsavedRuns; }

    public String getUnsavedEvent() { return unsavedEvent; }
    public void setUnsavedEvent(String unsavedEvent) { this.unsavedEvent = unsavedEvent; }

    public String getCurrentEvent() { return currentEvent; }
    public void setCurrentEvent(String currentEvent) { this.currentEvent = currentEvent; }

    public Integer getRuns() { return runs; }
    public void setRuns(Integer runs) { this.runs = runs; }

    public String getSelectedFielder() { return selectedFielder; }
    public void setSelectedFielder(String selectedFielder) { this.selectedFielder = selectedFielder; }

    public String getCustomFielder() { return customFielder; }
    public void setCustomFielder(String customFielder) { this.customFielder = customFielder; }

    public String getFieldingStatus() { return fieldingStatus; }
    public void setFieldingStatus(String fieldingStatus) { this.fieldingStatus = fieldingStatus; }

    public Integer getSavedRuns() { return savedRuns; }
    public void setSavedRuns(Integer savedRuns) { this.savedRuns = savedRuns; }

    public Integer getGivenRuns() { return givenRuns; }
    public void setGivenRuns(Integer givenRuns) { this.givenRuns = givenRuns; }

    
    
    
    
 // Add these fields to CricketMatch entity
    @Column(name = "current_fielding_team")
    private String currentFieldingTeam;

    @Column(name = "fielding_scenario")
    private String fieldingScenario = "powerplay"; // powerplay, middleOvers, deathOvers, testMatch

    @OneToMany(mappedBy = "match", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<FieldPosition> fieldPositions = new ArrayList<>();

    @OneToMany(mappedBy = "match", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<FieldPositionMovement> fieldPositionMovements = new ArrayList<>();

    // Add getters and setters
    public String getCurrentFieldingTeam() { return currentFieldingTeam; }
    public void setCurrentFieldingTeam(String currentFieldingTeam) { this.currentFieldingTeam = currentFieldingTeam; }

    public String getFieldingScenario() { return fieldingScenario; }
    public void setFieldingScenario(String fieldingScenario) { this.fieldingScenario = fieldingScenario; }

    public List<FieldPosition> getFieldPositions() { return fieldPositions; }
    public void setFieldPositions(List<FieldPosition> fieldPositions) { this.fieldPositions = fieldPositions; }

    public List<FieldPositionMovement> getFieldPositionMovements() { return fieldPositionMovements; }
    public void setFieldPositionMovements(List<FieldPositionMovement> fieldPositionMovements) { this.fieldPositionMovements = fieldPositionMovements; }


    // --- Getters and Setters for new fields ---
    public String getScore1() { return score1; }
    public void setScore1(String score1) { this.score1 = score1; }
    public String getScore2() { return score2; }
    public void setScore2(String score2) { this.score2 = score2; }
    public Double getOvers1() { return overs1; }
    public void setOvers1(Double overs1) { this.overs1 = overs1; }
    public Double getOvers2() { return overs2; }
    public void setOvers2(Double overs2) { this.overs2 = overs2; }
    public Double getRunRate1() { return runRate1; }
    public void setRunRate1(Double runRate1) { this.runRate1 = runRate1; }
    public Double getRunRate2() { return runRate2; }
    public void setRunRate2(Double runRate2) { this.runRate2 = runRate2; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<String> getCurrentBatsmen() { return currentBatsmen; }
    public void setCurrentBatsmen(List<String> currentBatsmen) { this.currentBatsmen = currentBatsmen; }
    public List<String> getRecentBalls() { return recentBalls; }
    public void setRecentBalls(List<String> recentBalls) { this.recentBalls = recentBalls; }
    public Integer getPrediction() { return prediction; }
    public void setPrediction(Integer prediction) { this.prediction = prediction; }
}