package services;

import entity.Player;
import entity.Team;
import entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import repository.PlayerRepository;
import repository.TeamRepository;
import repository.UserRepository;

import java.util.ArrayList;
import java.util.List;

@Service
public class DataInitializationService implements CommandLineRunner {

    @Autowired
    private PlayerRepository playerRepository;

    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        try {
            initializeUsers();
            initializeTeams();
            initializePlayers();
        } catch (Exception e) {
            System.err.println("⚠️ Data initialization failed: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void initializeUsers() {
        if (userRepository.count() == 0) {
            List<User> users = new ArrayList<>();

            User admin = new User("admin", "admin@cricket.com", passwordEncoder.encode("admin123"), "Admin", "User");
            admin.setRole("ADMIN");
            users.add(admin);

            users.add(new User("john", "john@cricket.com", passwordEncoder.encode("user123"), "John", "Doe"));
            users.add(new User("sarah", "sarah@cricket.com", passwordEncoder.encode("user123"), "Sarah", "Smith"));

            userRepository.saveAll(users);
            System.out.println("✅ Initialized " + users.size() + " users");
        }
    }

    private void initializeTeams() {
        if (teamRepository.count() == 0) {
            List<Team> teams = List.of(
                    createTeam("India", "IND", "🇮🇳", "Rohit Sharma", "Rahul Dravid", 1, 245, 168, 67, 10, 68.6, "#1e3a8a", "W,W,L,W,W"),
                    createTeam("Australia", "AUS", "🇦🇺", "Pat Cummins", "Andrew McDonald", 2, 238, 152, 72, 14, 63.9, "#dc2626", "W,L,W,L,W"),
                    createTeam("England", "ENG", "🏴", "Jos Buttler", "Matthew Mott", 3, 232, 142, 78, 12, 61.2, "#1e40af", "L,W,W,W,L"),
                    createTeam("New Zealand", "NZ", "🇳🇿", "Kane Williamson", "Gary Stead", 4, 220, 128, 82, 10, 58.2, "#000000", "W,L,L,W,W"),
                    createTeam("Pakistan", "PAK", "🇵🇰", "Babar Azam", "Misbah-ul-Haq", 5, 215, 118, 87, 10, 54.9, "#006600", "L,W,L,L,W"),
                    createTeam("South Africa", "SA", "🇿🇦", "Temba Bavuma", "Rob Walter", 6, 210, 112, 88, 10, 53.3, "#007749", "W,W,L,W,L")
            );

            teamRepository.saveAll(teams);
            System.out.println("✅ Initialized " + teams.size() + " teams");
        }
    }

    private Team createTeam(String name, String shortName, String flag, String captain, String coach,
                            Integer ranking, Integer totalMatches, Integer wins, Integer losses, Integer draws,
                            Double winPercentage, String primaryColor, String recentForm) {
        Team team = new Team(name, shortName);
        team.setFlagEmoji(flag);
        team.setCaptain(captain);
        team.setCoach(coach);
        team.setRanking(ranking);
        team.setTotalMatches(totalMatches);
        team.setWins(wins);
        team.setLosses(losses);
        team.setDraws(draws);
        team.setWinPercentage(winPercentage);
        team.setPrimaryColor(primaryColor);
        team.setRecentForm(recentForm);
        return team;
    }

    private void initializePlayers() {
        if (playerRepository.count() == 0) {
            List<Player> players = new ArrayList<>();

            Team india = teamRepository.findByName("India").orElse(null);
            Team australia = teamRepository.findByName("Australia").orElse(null);
            Team england = teamRepository.findByName("England").orElse(null);
            Team newZealand = teamRepository.findByName("New Zealand").orElse(null);
            Team pakistan = teamRepository.findByName("Pakistan").orElse(null);
            Team southAfrica = teamRepository.findByName("South Africa").orElse(null);

            if (india == null || australia == null) {
                System.err.println("⚠️ Warning: Some teams missing — skipping player creation.");
                return;
            }

            players.add(createPlayer("Virat", "Kohli", "vk", 35, "India", "Batsman", "IND",
                    "Right-handed", "Right-arm medium", 265, 12898, 4, 58.7, 92.5, 4.5, 18, "virat.jpg", india));
            players.add(createPlayer("Pat", "Cummins", "pc", 31, "Australia", "Bowler", "AUS",
                    "Right-handed", "Right-arm fast", 105, 650, 190, 12.5, 55.8, 4.8, 30, "cummins.jpg", australia));

            playerRepository.saveAll(players);
            System.out.println("✅ Initialized " + players.size() + " players");
        }
    }

    private Player createPlayer(String firstName, String lastName, String displayName, Integer age, String team,
                                String role, String country, String battingStyle, String bowlingStyle,
                                Integer matches, Integer runs, Integer wickets, Double average,
                                Double strikeRate, Double economy, Integer jerseyNumber, String imageUrl, Team teamEntity) {
        Player player = new Player();
        player.setFirstName(firstName);
        player.setLastName(lastName);
        player.setDisplayName(displayName);
        player.setAge(age);
        player.setTeam(team);
        player.setRole(role);
        player.setCountry(country);
        player.setBattingStyle(battingStyle);
        player.setBowlingStyle(bowlingStyle);
        player.setMatchesPlayed(matches);
        player.setTotalRuns(runs);
        player.setTotalWickets(wickets);
        player.setBattingAverage(average);
        player.setStrikeRate(strikeRate);
        player.setEconomyRate(economy);
        player.setJerseyNumber(jerseyNumber);
        player.setImageUrl(imageUrl);
        player.setTeamEntity(teamEntity);
        player.setIsInternational(true);
        return player;
    }
}
