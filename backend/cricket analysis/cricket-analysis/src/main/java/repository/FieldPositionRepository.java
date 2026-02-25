package repository;

import entity.FieldPosition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FieldPositionRepository extends JpaRepository<FieldPosition, Long> {
    
    List<FieldPosition> findByMatchId(Long matchId);
    
    List<FieldPosition> findByMatchIdAndIsActiveTrue(Long matchId);
    
    List<FieldPosition> findByMatchIdAndTeamName(Long matchId, String teamName);
    
    List<FieldPosition> findByMatchIdAndFieldCircle(Long matchId, String fieldCircle);
    
    Optional<FieldPosition> findByMatchIdAndPlayerIdAndIsActiveTrue(Long matchId, Long playerId);
    
    @Query("SELECT fp FROM FieldPosition fp WHERE fp.match.id = :matchId AND fp.overNumber = :overNumber")
    List<FieldPosition> findByMatchIdAndOverNumber(@Param("matchId") Long matchId, @Param("overNumber") Double overNumber);
    
    @Query("SELECT COUNT(fp) FROM FieldPosition fp WHERE fp.match.id = :matchId AND fp.fieldCircle = :fieldCircle AND fp.isActive = true")
    Integer countActiveFieldersByCircle(@Param("matchId") Long matchId, @Param("fieldCircle") String fieldCircle);
}