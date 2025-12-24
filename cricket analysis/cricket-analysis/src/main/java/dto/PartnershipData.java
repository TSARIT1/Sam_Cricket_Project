package dto;

public class PartnershipData {
    private String partnership;
    private Integer runs;
    private Integer balls;
    private Double runRate;
    private String batsman1;
    private String batsman2;

    public PartnershipData() {}

    public PartnershipData(String partnership, Integer runs, Integer balls) {
        this.partnership = partnership;
        this.runs = runs;
        this.balls = balls;
        this.runRate = balls > 0 ? (runs * 6.0) / balls : 0.0;
    }

    // Getters and Setters
    public String getPartnership() { return partnership; }
    public void setPartnership(String partnership) { this.partnership = partnership; }

    public Integer getRuns() { return runs; }
    public void setRuns(Integer runs) { this.runs = runs; }

    public Integer getBalls() { return balls; }
    public void setBalls(Integer balls) { this.balls = balls; }

    public Double getRunRate() { return runRate; }
    public void setRunRate(Double runRate) { this.runRate = runRate; }

    public String getBatsman1() { return batsman1; }
    public void setBatsman1(String batsman1) { this.batsman1 = batsman1; }
    public String getBatsman2() { return batsman2; }
    public void setBatsman2(String batsman2) { this.batsman2 = batsman2; }
}