package dto;

public class BallDeliveryRequest {
    //private Long matchId;
    private Integer innings;
    private Integer over;
    private Integer ball;
    private Long bowlerId;
    private Long batsmanId;
    private Integer runs;
    private Boolean isWicket;
    private String wicketType;
    private Boolean isExtra;
    private String extraType;
    private Integer extraRuns;
    private Long fielderId;
    private String deliveryType;
    private String extras;
    
    
    
   
    
    // Constructors
    public BallDeliveryRequest() {}
    
    public BallDeliveryRequest(Integer innings, Integer over, Integer ball, Long bowlerId,
                             Long batsmanId, Integer runs, Boolean isWicket, String wicketType) {
        //this.matchId = matchId;
        this.innings = innings;
        this.over = over;
        this.ball = ball;
        this.bowlerId = bowlerId;
        this.batsmanId = batsmanId;
        this.runs = runs;
        this.isWicket = isWicket;
        this.wicketType = wicketType;
    }
    
    // Getters and Setters with defaults
//    public Long getMatchId() {return matchId;}
//
//    public void setMatchId(Long matchId) {this.matchId = matchId;}

    public Integer getInnings() { return innings != null ? innings : 1; }
    public void setInnings(Integer innings) { this.innings = innings; }
    
    public Integer getOver() { return over != null ? over : 0; }
    public void setOver(Integer over) { this.over = over; }
    
    public Integer getBall() { return ball != null ? ball : 0; }
    public void setBall(Integer ball) { this.ball = ball; }
    
    public Long getBowlerId() { return bowlerId; }
    public void setBowlerId(Long bowlerId) { this.bowlerId = bowlerId; }
    
    public Long getBatsmanId() { return batsmanId; }
    public void setBatsmanId(Long batsmanId) { this.batsmanId = batsmanId; }
    
    public Integer getRuns() { return runs != null ? runs : 0; }
    public void setRuns(Integer runs) { this.runs = runs; }
    
    public Boolean getIsWicket() { return isWicket != null ? isWicket : false; }
    public void setIsWicket(Boolean isWicket) { this.isWicket = isWicket; }
    
    public String getWicketType() { return wicketType; }
    public void setWicketType(String wicketType) { this.wicketType = wicketType; }
    
    public Boolean getIsExtra() { return isExtra != null ? isExtra : false; }
    public void setIsExtra(Boolean isExtra) { this.isExtra = isExtra; }
    
    public String getExtraType() { return extraType; }
    public void setExtraType(String extraType) { this.extraType = extraType; }
    
    public Integer getExtraRuns() { return extraRuns != null ? extraRuns : 0; }
    public void setExtraRuns(Integer extraRuns) { this.extraRuns = extraRuns; }
    
    public Long getFielderId() { return fielderId; }
    public void setFielderId(Long fielderId) { this.fielderId = fielderId; }
    
    public String getDeliveryType() { return deliveryType; }
    public void setDeliveryType(String deliveryType) { this.deliveryType = deliveryType; }
    
    public String getExtras() { return extras; }
    public void setExtras(String extras) { this.extras = extras; }
    
    @Override
    public String toString() {
        return "BallDeliveryRequest{" +
                "innings=" + innings +
                ", over=" + over +
                ", ball=" + ball +
                ", bowlerId=" + bowlerId +
                ", batsmanId=" + batsmanId +
                ", runs=" + runs +
                ", isWicket=" + isWicket +
                ", wicketType='" + wicketType + '\'' +
                ", isExtra=" + isExtra +
                ", extraType='" + extraType + '\'' +
                ", extraRuns=" + extraRuns +
                ", fielderId=" + fielderId +
                '}';
    }
}