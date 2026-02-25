package dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class BallByBallResponseDTO {
    private Long id;
    private Integer innings;
    private Integer over;
    private Integer ball;
    private Integer runs;

    private Boolean isWicket;
    private String wicketType;

    private Boolean isExtra;
    private String extraType;
    private Integer extraRuns;

    private Long batsmanId;
    private Long bowlerId;
    private Long nonStrikerId;
    private Long fielderId;

    private String commentary;
    private LocalDateTime timestamp;
}
