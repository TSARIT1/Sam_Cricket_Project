package dto;

import jakarta.annotation.security.RunAs;

public class RunRateData {
    private Integer over;
    private Double runRate;
    private Double requiredRate;
    private Integer totalRuns;
    private Integer totalBalls;

    public RunRateData() {}

    public RunRateData(Integer over, Double runRate, Double requiredRate, Integer totalRuns, Integer totalBalls) {
        this.over = over;
        this.runRate = runRate;
        this.requiredRate = requiredRate;
        this.totalRuns = totalRuns;
        this.totalBalls = totalBalls;
    }


    // Getters and Setters
    public Integer getOver() { return over; }
    public void setOver(Integer over) { this.over = over; }

    public Double getRunRate() { return runRate; }
    public void setRunRate(Double runRate) { this.runRate = runRate; }

    public Double getRequiredRate() { return requiredRate; }
    public void setRequiredRate(Double requiredRate) { this.requiredRate = requiredRate; }

    public Integer getTotalRuns() { return totalRuns; }
    public void setTotalRuns(Integer totalRuns) { this.totalRuns = totalRuns; }
    public Integer getTotalBalls() { return totalBalls; }
    public void setTotalBalls(Integer totalBalls) { this.totalBalls = totalBalls; }
}