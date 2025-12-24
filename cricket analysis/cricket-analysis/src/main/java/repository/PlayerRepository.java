package repository;

import entity.Player;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlayerRepository extends JpaRepository<Player, Long> {
    
    List<Player> findByTeam(String team);
    
    List<Player> findByRole(String role);
    
    List<Player> findByCountry(String country);
    
    Optional<Player> findByDisplayName(String displayName);
    
    List<Player> findByDisplayNameContainingIgnoreCase(String displayName);
    
    List<Player> findByJerseyNumber(Integer jerseyNumber);
    
    @Query("SELECT p FROM Player p WHERE " +
           "LOWER(p.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.displayName) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<Player> searchPlayers(@Param("search") String search);
    
    @Query("SELECT DISTINCT p.team FROM Player p WHERE p.team IS NOT NULL")
    List<String> findDistinctTeams();
    
    @Query("SELECT DISTINCT p.role FROM Player p WHERE p.role IS NOT NULL")
    List<String> findDistinctRoles();
    
    boolean existsByDisplayName(String displayName);
}