package dto;

import lombok.Data;

@Data
public class BowlingSummaryDTO {
    private Long bowlerId;
    private String bowlerName;
    private String overs;
    private int maidens;
    private int totalRuns;
    private int wickets;
    private double economy;

    public BowlingSummaryDTO(Long bowlerId, String bowlerName, String overs, int maidens, int totalRuns, int wickets, double economy) {
        this.bowlerName = bowlerName;
        this.bowlerId = bowlerId;
        this.overs = overs;
        this.maidens = maidens;
        this.totalRuns = totalRuns;
        this.wickets = wickets;
        this.economy = economy;
    }
}
