package dto;

public class CricketMatchDTO {

    private String team1Country;

    private String team2Country;

    private String matchStatus;

    private String score1;

    private String score2;

    private Double overs1;

    private Double overs2;

    private Integer prediction;

    private String matchLevel;

    private String matchType;

    private int overs;

    private boolean team1IsInternational;

    private boolean team2IsInternational;

    private String team1State;

    private String team2State;

    private String venue;

    public String getVenue() {return venue;}
    public void setVenue(String venue) {this.venue = venue;}

    public String getMatchLevel() {return matchLevel;}
    public void setMatchLevel(String matchLevel) {this.matchLevel = matchLevel;}

    public String getMatchType() {return matchType;}
    public void setMatchType(String matchType) {this.matchType = matchType;}

    public int getOvers() {return overs;}
    public void setOvers(int overs) {this.overs = overs;}

    public boolean isTeam1IsInternational() {return team1IsInternational;}
    public void setTeam1IsInternational(boolean team1IsInternational) {this.team1IsInternational = team1IsInternational;}

    public boolean isTeam2IsInternational() {return team2IsInternational;}
    public void setTeam2IsInternational(boolean team2IsInternational) {this.team2IsInternational = team2IsInternational;}

    public String getTeam1State() {return team1State;}
    public void setTeam1State(String team1State) {this.team1State = team1State;}

    public String getTeam2State() {return team2State;}
    public void setTeam2State(String team2State) {this.team2State = team2State;}

    public String getMatchStatus() {
        return matchStatus;
    }
    public void setMatchStatus(String status){
        this.matchStatus=status;
    }

    public String getTeam1Country() {
        return team1Country;
    }
    public void setTeam1Country(String team1Country) {
        this.team1Country = team1Country;
    }

    public String getTeam2Country() {
        return team2Country;
    }
    public void setTeam2Country(String team2Country){
        this.team2Country = team2Country;
    }

    public Double getOvers1() {
        return overs1;
    }
    public void setOvers1(Double overs1) {
        this.overs1 = overs1;
    }

    public Double getOvers2() {
        return overs2;
    }
    public void setOvers2(Double overs2) {
        this.overs2 = overs2;
    }

    public String getScore1() {
        return score1;
    }
    public void setScore1(String score1) {
        this.score1 = score1;
    }

    public String getScore2() {
        return score2;
    }
    public void setScore2(String score2) {
        this.score2 = score2;
    }

    public Integer getPrediction() {
        return prediction;
    }
    public void setPrediction(Integer prediction) {
        this.prediction = prediction;
    }
}
