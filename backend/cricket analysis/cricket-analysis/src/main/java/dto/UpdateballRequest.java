package dto;

import lombok.Data;

@Data
public class UpdateballRequest {
    private Integer runs;

    private Boolean isWicket;
    private String wicketType;

    private Boolean isExtra;
    private String extraType;
    private Integer extraRuns;

    private Long batsmanId;
    private Long bowlerId;

    private String commentary;
}
