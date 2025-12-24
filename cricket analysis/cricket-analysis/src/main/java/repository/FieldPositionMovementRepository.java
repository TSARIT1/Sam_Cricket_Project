package repository;

import entity.FieldPositionMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FieldPositionMovementRepository extends JpaRepository<FieldPositionMovement, Long> {
    
    List<FieldPositionMovement> findByMatchIdOrderByTimestampDesc(Long matchId);
    
    List<FieldPositionMovement> findByMatchIdAndPlayerIdOrderByTimestampDesc(Long matchId, Long playerId);
    
    @Query("SELECT fpm FROM FieldPositionMovement fpm WHERE fpm.match.id = :matchId ORDER BY fpm.timestamp DESC LIMIT :limit")
    List<FieldPositionMovement> findRecentMovementsByMatchId(@Param("matchId") Long matchId, @Param("limit") int limit);
    
    @Query("SELECT fpm FROM FieldPositionMovement fpm WHERE fpm.match.id = :matchId AND fpm.overNumber = :overNumber ORDER BY fpm.timestamp DESC")
    List<FieldPositionMovement> findByMatchIdAndOverNumber(@Param("matchId") Long matchId, @Param("overNumber") Double overNumber);
}