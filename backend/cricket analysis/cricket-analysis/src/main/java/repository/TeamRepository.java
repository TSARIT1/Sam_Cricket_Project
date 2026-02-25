package repository;

import entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRepository extends JpaRepository<Team, Long> {
    
    Optional<Team> findByName(String name);
    
    Optional<Team> findByShortName(String shortName);
    
    List<Team> findByNameContainingIgnoreCase(String name);
    
    @Query("SELECT t FROM Team t WHERE LOWER(t.name) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR LOWER(t.shortName) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    List<Team> searchTeams(String searchTerm);
    
    boolean existsByName(String name);
    
    boolean existsByShortName(String shortName);
    
    List<Team> findByOrderByRankingAsc();

}