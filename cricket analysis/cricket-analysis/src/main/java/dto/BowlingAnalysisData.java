package dto;

public class BowlingAnalysisData {
    private String bowler;
    private Double overs;
    private Integer maidens;
    private Integer runs;
    private Integer wickets;
    private Double economy;

    public BowlingAnalysisData() {}

    public BowlingAnalysisData(String bowler, Double overs, Integer maidens, Integer runs, Integer wickets) {
        this.bowler = bowler;
        this.overs = overs;
        this.maidens = maidens;
        this.runs = runs;
        this.wickets = wickets;
        this.economy = overs > 0 ? runs / overs : 0.0;
    }

    // Getters and Setters
    public String getBowler() { return bowler; }
    public void setBowler(String bowler) { this.bowler = bowler; }

    public Double getOvers() { return overs; }
    public void setOvers(Double overs) { this.overs = overs; }

    public Integer getMaidens() { return maidens; }
    public void setMaidens(Integer maidens) { this.maidens = maidens; }

    public Integer getRuns() { return runs; }
    public void setRuns(Integer runs) { this.runs = runs; }

    public Integer getWickets() { return wickets; }
    public void setWickets(Integer wickets) { this.wickets = wickets; }

    public Double getEconomy() { return economy; }
    public void setEconomy(Double economy) { this.economy = economy; }
}