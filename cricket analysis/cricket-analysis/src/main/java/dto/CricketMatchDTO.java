package dto;

import entity.Team;
import jakarta.persistence.Column;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

public class CricketMatchDTO {

    private String team1;

    private String team2;

    private String status;

    private String score1;

    private String score2;

    private Double overs1;

    private Double overs2;

    private Integer prediction;

    public String getStatus() {
        return status;
    }
    public void setStatus(String status){
        this.status=status;
    }

    public String getTeam1() {
        return team1;
    }
    public void setTeam1(String team1) {
        this.team1 = team1;
    }

    public String getTeam2() {
        return team2;
    }
    public void setTeam2(String team2){
        this.team2=team2;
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
