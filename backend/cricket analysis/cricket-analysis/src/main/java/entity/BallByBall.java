package entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "ball_by_ball",
        indexes = {
                @Index(name = "idx_match_innings_over_ball", columnList = "match_id, innings, over_number, ball")
        }
)
@JsonIgnoreProperties({"matchId"})
public class BallByBall {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Match
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    @JsonIgnore
    private CricketMatch match;

    @Column(name = "innings", nullable = false)
    private Integer innings = 1;

    // ✅ We use column name "over_number" to avoid MySQL reserved keyword issues
    @Column(name = "over_number", nullable = false)
    private Integer over = 0;

    @Column(name = "ball", nullable = false)
    private Integer ball = 0;

    // Players
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bowler_id", nullable = false)
    @JsonIgnore
    private Player bowler;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "batsman_id", nullable = false)
    @JsonIgnore
    private Player batsman;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "non_striker_id")
    @JsonIgnore
    private Player nonStriker;

    // Runs / Wicket
    @Column(name = "runs", nullable = false)
    private Integer runs = 0;

    @Column(name = "is_wicket")
    private Boolean isWicket = false;

    @Column(name = "wicket_type")
    private String wicketType;

    // Extras
    @Column(name = "is_extra", nullable = false)
    private Boolean isExtra;

    @Column(name = "extra_type")
    private String extraType;

    @Column(name = "extra_runs")
    private Integer extraRuns = 0;

    // Fielder (optional)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fielder_id")
    @JsonIgnore
    private Player fielder;

    // Delivery Type (dot, boundary, six, wicket, etc.)
    @Column(name = "delivery_type")
    private String deliveryType;

    // Commentary
    @Column(name = "commentary", length = 500)
    private String commentary;

    @Column(name = "timestamp")
    private LocalDateTime timestamp = LocalDateTime.now();

    // Constructors
    public BallByBall() {}

    public BallByBall(CricketMatch match, Integer innings, Integer over, Integer ball,
                      Player bowler, Player batsman, Integer runs, Boolean isWicket,
                      String wicketType, String commentary) {
        this.match = match;
        this.innings = innings != null ? innings : 1;
        this.over = over != null ? over : 0;
        this.ball = ball != null ? ball : 0;
        this.bowler = bowler;
        this.batsman = batsman;
        this.runs = runs != null ? runs : 0;
        this.isWicket = isWicket != null ? isWicket : false;
        this.wicketType = wicketType;
        this.commentary = commentary;
        this.timestamp = LocalDateTime.now();
    }

    // Getters & Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public CricketMatch getMatch() { return match; }
    public void setMatch(CricketMatch match) { this.match = match; }

    public Long getMatchId() {
        return match != null ? match.getId() : null;
    }

    public Integer getInnings() { return innings; }
    public void setInnings(Integer innings) { this.innings = innings != null ? innings : 1; }

    public Integer getOver() { return over; }
    public void setOver(Integer over) { this.over = over != null ? over : 0; }

    public Integer getBall() { return ball; }
    public void setBall(Integer ball) { this.ball = ball != null ? ball : 0; }

    public Player getBowler() { return bowler; }
    public void setBowler(Player bowler) { this.bowler = bowler; }

    public Player getBatsman() { return batsman; }
    public void setBatsman(Player batsman) { this.batsman = batsman; }

    public Player getNonStriker() { return nonStriker; }
    public void setNonStriker(Player nonStriker) { this.nonStriker = nonStriker; }

    public Integer getRuns() { return runs != null ? runs : 0; }
    public void setRuns(Integer runs) { this.runs = runs != null ? runs : 0; }

    public Boolean getIsWicket() { return isWicket != null ? isWicket : false; }
    public void setIsWicket(Boolean isWicket) { this.isWicket = isWicket != null ? isWicket : false; }

    public String getWicketType() { return wicketType; }
    public void setWicketType(String wicketType) { this.wicketType = wicketType; }

    public Boolean getIsExtra() { return isExtra != null ? isExtra : false; }
    public void setIsExtra(Boolean isExtra) { this.isExtra = isExtra != null ? isExtra : false; }

    public String getExtraType() { return extraType; }
    public void setExtraType(String extraType) { this.extraType = extraType; }

    public Integer getExtraRuns() { return extraRuns != null ? extraRuns : 0; }
    public void setExtraRuns(Integer extraRuns) { this.extraRuns = extraRuns != null ? extraRuns : 0; }

    public Player getFielder() { return fielder; }
    public void setFielder(Player fielder) { this.fielder = fielder; }

    public String getDeliveryType() { return deliveryType; }
    public void setDeliveryType(String deliveryType) { this.deliveryType = deliveryType; }

    public String getCommentary() { return commentary; }
    public void setCommentary(String commentary) { this.commentary = commentary; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp != null ? timestamp : LocalDateTime.now();
    }

    // Auto defaults before save
    @PrePersist
    protected void onCreate() {
        timestamp = timestamp != null ? timestamp : LocalDateTime.now();
        runs = getRuns();
        extraRuns = getExtraRuns();
        isWicket = getIsWicket();
        isExtra = getIsExtra();
        innings = innings != null ? innings : 1;
        over = over != null ? over : 0;
        ball = ball != null ? ball : 0;
    }

    @Override
    public String toString() {
        return "BallByBall{" +
                "id=" + id +
                ", match=" + getMatchId() +
                ", innings=" + innings +
                ", over=" + over +
                ", ball=" + ball +
                ", batsman=" + (batsman != null ? batsman.getDisplayName() : "null") +
                ", bowler=" + (bowler != null ? bowler.getDisplayName() : "null") +
                ", runs=" + runs +
                ", isWicket=" + isWicket +
                ", wicketType='" + wicketType + '\'' +
                '}';
    }
}