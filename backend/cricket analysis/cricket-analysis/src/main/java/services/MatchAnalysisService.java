package services;

import dto.*;
import entity.BallByBall;
import entity.CricketMatch;
import entity.Player;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchAnalysisService {

    @Autowired
    private CricketService cricketService;

    public List<RunRateData> getRunRateAnalysis(Long matchId, Integer startOver, Integer endOver) {
        CricketMatch match = cricketService.getMatchById(matchId);
        if (match == null) {
            throw new RuntimeException("Match not found");
        }

        List<BallByBall> balls = cricketService.getMatchCommentary(matchId);
        List<RunRateData> runRateData = new ArrayList<>();

        // Group balls by over
        Map<Integer, List<BallByBall>> ballsByOver = balls.stream()
                .filter(ball -> ball.getInnings() == 1) // First innings for run rate
                .collect(Collectors.groupingBy(BallByBall::getOver));

        int totalRuns = 0;
        int totalBalls = 0;

        for (int over = 0; over <= 50; over++) {
            if (ballsByOver.containsKey(over)) {
                List<BallByBall> overBalls = ballsByOver.get(over);
                int overRuns = overBalls.stream().mapToInt(BallByBall::getRuns).sum();
                totalRuns += overRuns;
                totalBalls += overBalls.size();

                double currentRunRate = totalBalls > 0 ? (totalRuns * 6.0) / totalBalls : 0.0;
                
                // Calculate required run rate for second innings (simplified)
                double requiredRunRate = calculateRequiredRunRate(match, over, totalRuns);

                runRateData.add(new RunRateData(over, currentRunRate, requiredRunRate, totalRuns, totalBalls));
            }
        }

        return runRateData;
    }

    public List<PartnershipData> getPartnershipAnalysis(Long matchId) {
        List<BallByBall> balls = cricketService.getMatchCommentary(matchId);
        List<PartnershipData> partnerships = new ArrayList<>();

        // Simplified partnership calculation
        // In real implementation, you would track wicket falls and partnership breaks
        partnerships.add(new PartnershipData("1st", 45, 52));
        partnerships.add(new PartnershipData("2nd", 78, 65));
        partnerships.add(new PartnershipData("3rd", 112, 98));
        partnerships.add(new PartnershipData("4th", 34, 28));
        partnerships.add(new PartnershipData("5th", 67, 55));

        return partnerships;
    }

    public List<BowlingAnalysisData> getBowlingAnalysis(Long matchId) {
        List<BallByBall> balls = cricketService.getMatchCommentary(matchId);
        Map<Long, BowlingStats> bowlerStats = new HashMap<>();

        // Calculate bowling statistics
        for (BallByBall ball : balls) {
            if (ball.getInnings() == 1) { // First innings bowling
                Long bowlerId = ball.getBowler().getId();
                BowlingStats stats = bowlerStats.getOrDefault(bowlerId, new BowlingStats());
                
                stats.addBall(ball.getRuns(), ball.getIsWicket());
                bowlerStats.put(bowlerId, stats);
            }
        }

        // Convert to DTOs
        return bowlerStats.entrySet().stream()
                .map(entry -> {
                    BowlingStats stats = entry.getValue();
                    String bowlerName = entry.getKey() + ""; // In real implementation, fetch bowler name
                    return new BowlingAnalysisData(
                        bowlerName,
                        stats.getOvers(),
                        stats.getMaidens(),
                        stats.getRuns(),
                        stats.getWickets()
                    );
                })
                .collect(Collectors.toList());
    }

    public List<BallByBall> getBallByBallCommentary(Long matchId, Integer startOver, Integer endOver) {
        List<BallByBall> allBalls = cricketService.getMatchCommentary(matchId);
        
        return allBalls.stream()
                .filter(ball -> ball.getOver() >= startOver && ball.getOver() <= endOver)
                .collect(Collectors.toList());
    }

    // --- Dashboard API additions ---
    public Integer getWinProbability(Long matchId) {
        CricketMatch match = cricketService.getMatchById(matchId);
        if (match == null) throw new RuntimeException("Match not found");
        return match.getPrediction();
    }

    public List<String> getRecentBalls(Long matchId) {
        CricketMatch match = cricketService.getMatchById(matchId);
        if (match == null) throw new RuntimeException("Match not found");
        return match.getRecentBalls();
    }

    public List<String> getCurrentBatsmen(Long matchId) {
        CricketMatch match = cricketService.getMatchById(matchId);
        if (match == null) throw new RuntimeException("Match not found");
        return match.getCurrentBatsmen();
    }

    public String getCurrentBowler(Long matchId) {
        CricketMatch match = cricketService.getMatchById(matchId);
        if (match == null) throw new RuntimeException("Match not found");
        // If currentBowler is set as Player, return display name or id
        if (match.getCurrentBowler() != null) {
            Player bowler = match.getCurrentBowler();
            return bowler.getDisplayName() != null ? bowler.getDisplayName() : String.valueOf(bowler.getId());
        }
        return null;
    }

    // Optionally update run rate analysis to use overs1/runRate1 if present
    public List<RunRateData> getRunRateAnalysisV2(Long matchId) {
        CricketMatch match = cricketService.getMatchById(matchId);
        if (match == null) throw new RuntimeException("Match not found");
        List<RunRateData> runRateData = new ArrayList<>();
        if (match.getOvers1() != null && match.getRunRate1() != null) {
            runRateData.add(new RunRateData(
                match.getOvers1().intValue(),
                match.getRunRate1(),
                0.0,
                match.getScore1() != null ? parseScore(match.getScore1()) : 0,
                (int)(match.getOvers1() * 6)
            ));
        }
        return runRateData;
    }

    // Helper to parse score string (e.g., "245/3")
    private int parseScore(String score) {
        if (score == null || !score.contains("/")) return 0;
        try {
            return Integer.parseInt(score.split("/")[0]);
        } catch (Exception e) {
            return 0;
        }
    }

    private double calculateRequiredRunRate(CricketMatch match, int currentOver, int currentScore) {
        // Simplified required run rate calculation
        if (match.getCurrentInnings() == 1) {
            return 0.0; // No required rate in first innings
        }

        int target = match.getTeam1Score() + 1;
        int runsNeeded = target - currentScore;
        int ballsRemaining = (50 - currentOver) * 6;

        return ballsRemaining > 0 ? (runsNeeded * 6.0) / ballsRemaining : 0.0;
    }

    // Helper class for bowling statistics
    private static class BowlingStats {
        private int balls = 0;
        private int runs = 0;
        private int wickets = 0;
        private int maidens = 0;

        public void addBall(int runs, boolean isWicket) {
            this.balls++;
            this.runs += runs;
            if (isWicket) this.wickets++;
            if (runs == 0) {
                // Check if over is maiden (simplified)
                if (balls % 6 == 0) {
                    maidens++;
                }
            }
        }

        public double getOvers() {
            return balls / 6 + (balls % 6) / 10.0;
        }

        public int getMaidens() { return maidens; }
        public int getRuns() { return runs; }
        public int getWickets() { return wickets; }
    }
}