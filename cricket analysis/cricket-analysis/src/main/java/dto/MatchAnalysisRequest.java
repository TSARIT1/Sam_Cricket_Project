package dto;

public class MatchAnalysisRequest {
    private Long matchId;
    private Integer startOver;
    private Integer endOver;
    private String analysisType;

    public MatchAnalysisRequest() {}

    public MatchAnalysisRequest(Long matchId, Integer startOver, Integer endOver, String analysisType) {
        this.matchId = matchId;
        this.startOver = startOver;
        this.endOver = endOver;
        this.analysisType = analysisType;
    }

    // Getters and Setters
    public Long getMatchId() { return matchId; }
    public void setMatchId(Long matchId) { this.matchId = matchId; }

    public Integer getStartOver() { return startOver; }
    public void setStartOver(Integer startOver) { this.startOver = startOver; }

    public Integer getEndOver() { return endOver; }
    public void setEndOver(Integer endOver) { this.endOver = endOver; }

    public String getAnalysisType() { return analysisType; }
    public void setAnalysisType(String analysisType) { this.analysisType = analysisType; }
}