package entity;

import java.time.LocalDateTime;

public class Main {
    public static void main(String[] args) {
        // FIXED: Using simplified constructor
        Player player1 = new Player(
            "Virat", "Kohli", "V. Kohli", 35, "India", 
            "Batsman", "Right-arm medium", "Right-handed"
        );
        
        Player player2 = new Player(
            "Jasprit", "Bumrah", "J. Bumrah", 30, "India", 
            "Bowler", "Right-arm fast", "Right-handed"
        );
        
        Player player3 = new Player(
            "David", "Warner", "D. Warner", 37, "Australia", 
            "Batsman", "Right-arm legbreak", "Left-handed"
        );
        
        Player player4 = new Player(
            "Pat", "Cummins", "P. Cummins", 31, "Australia", 
            "Bowler", "Right-arm fast", "Right-handed"
        );
        
        // Set additional player attributes
        player1.setIsInternational(true);
        player1.setBattingAverage(57.32);
        player1.setStrikeRate(92.5);
        player1.setTotalRuns(12898);
        player1.setMatchesPlayed(265);
        
        player2.setIsInternational(true);
        player2.setBowlingAverage(22.54);
        player2.setTotalWickets(210);
        player2.setMatchesPlayed(120);
        
        player3.setIsInternational(true);
        player3.setBattingAverage(45.31);
        player3.setStrikeRate(95.2);
        player3.setTotalRuns(10325);
        player3.setMatchesPlayed(231);
        
        player4.setIsInternational(true);
        player4.setBowlingAverage(21.63);
        player4.setTotalWickets(290);
        player4.setMatchesPlayed(145);
        
        // Create teams
        Team team1 = new Team("India", "IND");
        Team team2 = new Team("Australia", "AUS");
        
        // Create match with enhanced constructor
        CricketMatch match = new CricketMatch("ODI", 50, "MCG", team1, team2);
        match.setMatchDate(LocalDateTime.now());
        
        // Set current players
        match.setStriker(player1);
        match.setNonStriker(player3);
        match.setCurrentBowler(player4);
        
        // Set initial match state
        match.setTeam1Score(245);
        match.setTeam1Wickets(6);
        match.setTeam1Overs(45.2);
        
        // Demonstrate ball-by-ball functionality
        System.out.println("=== CRICKET MATCH SIMULATION ===");
        System.out.println("Match: " + team1.getName() + " vs " + team2.getName());
        System.out.println("Venue: " + match.getVenue());
        System.out.println();
        
        // Test match business logic
        System.out.println("=== MATCH STATUS ===");
        System.out.println("Match Status: " + match.getMatchStatus());
        System.out.println("Is Match Completed: " + match.isMatchCompleted());
        
        // Test adding runs
        System.out.println("\n=== ADDING RUNS ===");
        System.out.println("Before - Team 1 Score: " + match.getTeam1Score());
        match.addRun(4);
        System.out.println("After adding 4 runs - Team 1 Score: " + match.getTeam1Score());
        
        // Test adding wicket
        System.out.println("\n=== ADDING WICKET ===");
        System.out.println("Before - Team 1 Wickets: " + match.getTeam1Wickets());
        match.addWicket();
        System.out.println("After adding wicket - Team 1 Wickets: " + match.getTeam1Wickets());
        
        // Test match start
        System.out.println("\n=== STARTING MATCH ===");
        match.startMatch(team1, "BAT");
        System.out.println("Toss Winner: " + match.getTossWinner().getName());
        System.out.println("Toss Decision: " + match.getTossDecision());
        System.out.println("Match Status: " + match.getMatchStatus());
        System.out.println("Current Innings: " + match.getCurrentInnings());
        
        // Test creating a ball-by-ball entry
        System.out.println("\n=== BALL-BY-BALL EXAMPLE ===");
        BallByBall ball = new BallByBall(match, 1, 1, 1, player4, player1, 4, false, null, "Beautiful cover drive for four!");
        System.out.println(ball);
        
        // Test match completion conditions
        System.out.println("\n=== MATCH COMPLETION TEST ===");
        match.setCurrentInnings(2);
        match.setTeam2Score(250);
        match.setTeam2Wickets(4);
        System.out.println("Is Match Completed: " + match.isMatchCompleted());
        
        // Complete the match
        match.setWinningTeam(team2);
        match.setMatchResult("Australia won by 6 wickets");
        match.setMatchStatus("COMPLETED");
        match.setManOfTheMatch("David Warner");
        
        System.out.println("\n=== FINAL MATCH RESULT ===");
        System.out.println("Winning Team: " + (match.getWinningTeam() != null ? match.getWinningTeam().getName() : "Draw"));
        System.out.println("Result: " + match.getMatchResult());
        System.out.println("Man of the Match: " + match.getManOfTheMatch());
        
        // Display player statistics
        System.out.println("\n=== PLAYER STATISTICS ===");
        System.out.println(player1.getDisplayName() + " - Matches: " + player1.getMatchesPlayed() + 
                          ", Runs: " + player1.getTotalRuns() + ", Avg: " + player1.getBattingAverage());
        System.out.println(player2.getDisplayName() + " - Matches: " + player2.getMatchesPlayed() + 
                          ", Wickets: " + player2.getTotalWickets() + ", Avg: " + player2.getBowlingAverage());
        System.out.println(player3.getDisplayName() + " - Matches: " + player3.getMatchesPlayed() + 
                          ", Runs: " + player3.getTotalRuns() + ", Avg: " + player3.getBattingAverage());
        System.out.println(player4.getDisplayName() + " - Matches: " + player4.getMatchesPlayed() + 
                          ", Wickets: " + player4.getTotalWickets() + ", Avg: " + player4.getBowlingAverage());
    }
}