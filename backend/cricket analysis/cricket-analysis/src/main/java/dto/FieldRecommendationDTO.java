package dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FieldRecommendationDTO {
    private String playerName;
    private String fromPosition;
    private String toPosition;
    private String reason;
}
