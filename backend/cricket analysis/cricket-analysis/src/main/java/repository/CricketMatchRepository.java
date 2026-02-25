package repository;

import entity.CricketMatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CricketMatchRepository extends JpaRepository<CricketMatch, Long> {

    // 🔹 Basic filters
    List<CricketMatch> findByMatchType(String matchType);

    List<CricketMatch> findByVenueContainingIgnoreCase(String venue);

    List<CricketMatch> findByMatchStatus(String matchStatus);

    List<CricketMatch> findByMatchDateBetween(LocalDateTime start, LocalDateTime end);

    // 🔹 Search by team name (existing)
    @Query("SELECT m FROM CricketMatch m WHERE m.team1.name = :teamName OR m.team2.name = :teamName")
    List<CricketMatch> findMatchesByTeamName(@Param("teamName") String teamName);

    // 🔹 Matches won by a team
    @Query("SELECT m FROM CricketMatch m WHERE m.winningTeam.id = :teamId")
    List<CricketMatch> findMatchesWonByTeam(@Param("teamId") Long teamId);

    // 🔹 Get all live matches
    @Query("SELECT m FROM CricketMatch m WHERE m.matchStatus = 'LIVE'")
    List<CricketMatch> findLiveMatches();

    // 🆕 New query: find matches where the given team is batting or fielding
    @Query("SELECT m FROM CricketMatch m WHERE LOWER(m.battingTeam) = LOWER(:teamName) OR LOWER(m.fieldingTeam) = LOWER(:teamName)")
    List<CricketMatch> findByBattingOrFieldingTeam(@Param("teamName") String teamName);

    // 🆕 Optional: Search matches where either team name, venue, or level matches a keyword (for frontend search)
    @Query("SELECT m FROM CricketMatch m WHERE LOWER(m.team1.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(m.team2.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(m.venue) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(m.matchLevel) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<CricketMatch> searchMatches(@Param("keyword") String keyword);

}
