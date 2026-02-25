package repository;

import Interface.BowlingAggregation;
import entity.BallByBall;
import entity.CricketMatch;
import jakarta.persistence.QueryHint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.QueryHints;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BallByBallRepository extends JpaRepository<BallByBall, Long> {

    // MAIN COMMENTARY FETCH - Used everywhere
    List<BallByBall> findByMatchOrderByInningsAscOverAscBallAsc(CricketMatch match);

    // Filter commentary by innings
    List<BallByBall> findByMatchAndInningsOrderByOverAscBallAsc(CricketMatch match, Integer innings);

    // Fetch using matchId directly
    @Query("SELECT b FROM BallByBall b WHERE b.match.id = :matchId ORDER BY b.innings ASC, b.over ASC, b.ball ASC")
    List<BallByBall> findByMatchIdOrderByInningsAscOverAscBallAsc(@Param("matchId") Long matchId);

    // Fetch innings using matchId
    @Query("SELECT b FROM BallByBall b WHERE b.match.id = :matchId AND b.innings = :innings ORDER BY b.over ASC, b.ball ASC")
    List<BallByBall> findByMatchIdAndInningsOrderByOverAscBallAsc(@Param("matchId") Long matchId, @Param("innings") Integer innings);

    // ✅ REQUIRED BY CricketService (checks duplicate ball)
    @Query("SELECT CASE WHEN COUNT(b) > 0 THEN true ELSE false END FROM BallByBall b WHERE b.match.id = :matchId AND b.innings = :innings AND b.over = :over AND b.ball = :ball")
    boolean existsByMatchIdAndInningsAndOverAndBall(@Param("matchId") Long matchId, @Param("innings") Integer innings, @Param("over") Integer over, @Param("ball") Integer ball);

    // Total runs in an innings
    @Query("SELECT SUM(b.runs + COALESCE(b.extraRuns,0)) FROM BallByBall b WHERE b.match.id = :matchId AND b.innings = :innings")
    Integer getTotalRunsByMatchAndInnings(@Param("matchId") Long matchId, @Param("innings") Integer innings);

    // Total wickets in an innings
    @Query("SELECT COUNT(b) FROM BallByBall b WHERE b.match.id = :matchId AND b.innings = :innings AND b.isWicket = true")
    Integer getTotalWicketsByMatchAndInnings(@Param("matchId") Long matchId, @Param("innings") Integer innings);

    // Batting balls of specific player
    @Query("SELECT b FROM BallByBall b WHERE b.match.id = :matchId AND b.batsman.id = :playerId ORDER BY b.over, b.ball")
    List<BallByBall> findPlayerBattingBalls(@Param("matchId") Long matchId, @Param("playerId") Long playerId);

    // Bowling balls of specific player
    @Query("SELECT b FROM BallByBall b WHERE b.match.id = :matchId AND b.bowler.id = :playerId ORDER BY b.over, b.ball")
    List<BallByBall> findPlayerBowlingBalls(@Param("matchId") Long matchId, @Param("playerId") Long playerId);

    // Wickets by bowler
    @Query("SELECT COUNT(b) FROM BallByBall b WHERE b.match.id = :matchId AND b.innings = :innings AND b.bowler.id = :bowlerId AND b.isWicket = true AND b.wicketType <> 'RUN_OUT'")
    Integer getWicketsByBowler(@Param("matchId") Long matchId, @Param("innings") Integer innings, @Param("bowlerId") Long bowlerId);

    // Runs scored by batsman
    @Query("SELECT SUM(b.runs) FROM BallByBall b WHERE b.match.id = :matchId AND b.innings = :innings AND b.batsman.id = :batsmanId")
    Integer getRunsByBatsman(@Param("matchId") Long matchId, @Param("innings") Integer innings, @Param("batsmanId") Long batsmanId);

    // Balls faced by batsman
    @Query("SELECT COUNT(b) FROM BallByBall b WHERE b.match.id = :matchId AND b.innings = :innings AND b.batsman.id = :batsmanId")
    Integer getBallsFacedByBatsman(@Param("matchId") Long matchId, @Param("innings") Integer innings, @Param("batsmanId") Long batsmanId);

    // Fetch by matchId (simple)
    @Query("SELECT b FROM BallByBall b WHERE b.match.id = :matchId")
    BallByBall findByMatchId(@Param("matchId") Long matchId);

    // Fetch by matchId & innings (simple)
    @Query("SELECT b FROM BallByBall b WHERE b.match.id = :matchId AND b.innings = :innings")
    List<BallByBall> findByMatchIdAndInnings(@Param("matchId") Long matchId, @Param("innings") Integer innings);

    // Range query for overs
    @Query("SELECT b FROM BallByBall b WHERE b.match.id = :matchId AND b.over BETWEEN :startOver AND :endOver ORDER BY b.over, b.ball")
    List<BallByBall> findByMatchIdAndOverRange(@Param("matchId") Long matchId,
                                               @Param("startOver") Integer startOver,
                                               @Param("endOver") Integer endOver);

    Optional<BallByBall> findByIdAndMatch_Id(Long ballId, Long matchId);

    @QueryHints(@QueryHint(name = "org.hibernate.cacheable", value = "false"))
    Optional<BallByBall> findTopByMatchAndInningsOrderByIdDesc(CricketMatch match, int innings);

    @Query("""
        SELECT 
            b.bowler.id AS bowlerId,
            SUM(CASE WHEN b.isExtra = false THEN 1 ELSE 0 END) AS legalBalls,
            SUM(b.runs + COALESCE(b.extraRuns, 0)) AS totalRuns,
            SUM(CASE WHEN b.wicketType IS NOT NULL THEN 1 ELSE 0 END) AS wickets
        FROM BallByBall b
        WHERE b.match.id = :matchId
        GROUP BY b.bowler.id
    """)
    List<BowlingAggregation> getBowlingSummary(@Param("matchId") Long matchId);

}