package dto;

import lombok.Data;
import lombok.RequiredArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@RequiredArgsConstructor
public class LiveMatchDTO {
    private Long id;
    private String team1Name;
    private String team2Name;
    private LocalDateTime matchDate;

    public LiveMatchDTO(Long id, String team1Name, String team2Name, LocalDateTime matchDate) {
        this.id = id;
        this.team1Name = team1Name;
        this.team2Name = team2Name;
        this.matchDate = matchDate;
    }
}
