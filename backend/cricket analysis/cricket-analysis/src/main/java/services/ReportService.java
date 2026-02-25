package services;

import java.util.*;
import java.util.stream.Collectors;
import com.itextpdf.text.Font;
import entity.*;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import repository.BallByBallRepository;
import repository.CricketMatchRepository;
import repository.FieldPositionMovementRepository;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ReportService {

    @Autowired
    private CricketMatchRepository matchRepository;

    @Autowired
    private BallByBallRepository ballByBallRepository;

    @Autowired
    private FieldPositionMovementRepository fieldPositionMovementRepository;

    // PDF Report Generation
    public byte[] generateMatchPdfReport(Long matchId) {
        try {
            CricketMatch match = matchRepository.findById(matchId)
                    .orElseThrow(() -> new RuntimeException("Match not found"));

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, baos);

            document.open();

            // Title
            com.itextpdf.text.Font titleFont = new com.itextpdf.text.Font(com.itextpdf.text.Font.FontFamily.HELVETICA, 18, com.itextpdf.text.Font.BOLD);
            Paragraph title = new Paragraph("CRICKET MATCH REPORT", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            // Match Information
            addMatchInfo(document, match);

            // Scorecard
            addScorecard(document, match);

            // Ball-by-Ball Commentary
            addCommentary(document, match);

            // Fielding Movements
            addFieldingMovements(document, match);

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error generating PDF report: " + e.getMessage(), e);
        }
    }

    private void addFieldingMovements(Document document, CricketMatch match)
            throws DocumentException {

        List<FieldPositionMovement> movements =
                fieldPositionMovementRepository.findByMatchIdOrderByTimestampDesc(match.getId());

        if (movements.isEmpty()) {
            return;
        }

        Paragraph title = new Paragraph(
                "Fielding Movements",
                FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14)
        );
        title.setSpacingBefore(20);
        title.setSpacingAfter(10);
        document.add(title);

        PdfPTable table = new PdfPTable(6);
        table.setWidthPercentage(100);
        table.setSpacingBefore(5);

        Font headerFont = new Font(Font.FontFamily.HELVETICA,12,Font.BOLD);

        table.addCell(new PdfPCell(new Phrase("Over", headerFont)));
        table.addCell(new PdfPCell(new Phrase("Ball", headerFont)));
        table.addCell(new PdfPCell(new Phrase("Player", headerFont)));
        table.addCell(new PdfPCell(new Phrase("From", headerFont)));
        table.addCell(new PdfPCell(new Phrase("To", headerFont)));
        table.addCell(new PdfPCell(new Phrase("Type", headerFont)));

        for (FieldPositionMovement m : movements) {
            String over = String.valueOf(m.getOverNumber().intValue());
            table.addCell(over);
            table.addCell(String.valueOf(m.getBallNumber()));
            table.addCell(m.getPlayer().getFirstName());
            table.addCell(m.getFromPosition());
            table.addCell(m.getToPosition());
            table.addCell(m.getMovementType());
        }
        document.add(table);
    }

    private void addMatchInfo(Document document, CricketMatch match) throws DocumentException {
        com.itextpdf.text.Font headerFont = new com.itextpdf.text.Font(com.itextpdf.text.Font.FontFamily.HELVETICA, 12, com.itextpdf.text.Font.BOLD);
        com.itextpdf.text.Font normalFont = new com.itextpdf.text.Font(com.itextpdf.text.Font.FontFamily.HELVETICA, 10, com.itextpdf.text.Font.NORMAL);

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        table.setSpacingAfter(15);

        addTableHeaderCell(table, "Match Information", headerFont, 2);

        addTableCell(table, "Match Type:", normalFont);
        addTableCell(table, safe(match.getMatchType()), normalFont);

        addTableCell(table, "Venue:", normalFont);
        addTableCell(table, safe(match.getVenue()), normalFont);

        addTableCell(table, "Date:", normalFont);
        addTableCell(table, match.getMatchDate() != null ? match.getMatchDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")) : "TBD", normalFont);

        addTableCell(table, "Teams:", normalFont);
        String teams = (match.getTeam1Country() != null ? match.getTeam1Country() : "TBD") + " vs " + (match.getTeam2Country() != null ? match.getTeam2Country() : "TBD");
        addTableCell(table, teams, normalFont);

        addTableCell(table, "Toss:", normalFont);
        String toss = (match.getTossWinner() != null ? match.getTossWinner().getName() : "TBD") + (match.getTossDecision() != null ? " chose to " + match.getTossDecision() : "");
        addTableCell(table, toss, normalFont);

        addTableCell(table, "Result:", normalFont);
        addTableCell(table, match.getMatchResult() != null ? match.getMatchResult() : "Match in progress", normalFont);

        addTableCell(table, "Man of the Match:", normalFont);
        addTableCell(table, match.getManOfTheMatch() != null ? match.getManOfTheMatch() : "TBD", normalFont);

        document.add(table);
    }

    private void addScorecard(Document document, CricketMatch match) throws DocumentException {
        com.itextpdf.text.Font headerFont = new com.itextpdf.text.Font(com.itextpdf.text.Font.FontFamily.HELVETICA, 12, com.itextpdf.text.Font.BOLD);

        Paragraph team1Header = new Paragraph((match.getTeam1() != null ? match.getTeam1().getName() : "Team 1") + " - " +
                (match.getTeam1Score() != null ? match.getTeam1Score() : 0) + "/" +
                (match.getTeam1Wickets() != null ? match.getTeam1Wickets() : 0) + " (" +
                String.format("%.1f", match.getTeam1Overs() != null ? match.getTeam1Overs() : 0.0) + " overs)", headerFont);
        team1Header.setSpacingAfter(10);
        document.add(team1Header);

        Paragraph team2Header = new Paragraph((match.getTeam2() != null ? match.getTeam2().getName() : "Team 2") + " - " +
                (match.getTeam2Score() != null ? match.getTeam2Score() : 0) + "/" +
                (match.getTeam2Wickets() != null ? match.getTeam2Wickets() : 0) + " (" +
                String.format("%.1f", match.getTeam2Overs() != null ? match.getTeam2Overs() : 0.0) + " overs)", headerFont);
        team2Header.setSpacingAfter(15);
        document.add(team2Header);
    }

    private void addCommentary(Document document, CricketMatch match)
            throws DocumentException {

        Font headerFont = new Font(Font.FontFamily.HELVETICA, 12, Font.BOLD);
        Font normalFont = new Font(Font.FontFamily.HELVETICA, 10);

        Paragraph commentaryHeader =
                new Paragraph("Ball-by-Ball Commentary", headerFont);
        commentaryHeader.setSpacingAfter(10);
        document.add(commentaryHeader);

        List<BallByBall> commentary =
                ballByBallRepository.findByMatchOrderByInningsAscOverAscBallAsc(match);

        if (commentary == null || commentary.isEmpty()) {
            document.add(new Paragraph("No commentary available.", normalFont));
            return;
        }

        Map<Integer, List<BallByBall>> commentaryByInnings =
                commentary.stream()
                        .collect(Collectors.groupingBy(
                                BallByBall::getInnings,
                                LinkedHashMap::new,
                                Collectors.toList()
                        ));

        for (Map.Entry<Integer, List<BallByBall>> entry : commentaryByInnings.entrySet()) {

            Paragraph inningsHeader =
                    new Paragraph("INNINGS " + entry.getKey(), headerFont);
            inningsHeader.setSpacingBefore(10);
            inningsHeader.setSpacingAfter(5);
            document.add(inningsHeader);

            for (BallByBall ball : entry.getValue()) {
                String ballText = String.format(
                        "%d.%d - %s",
                        ball.getOver(),
                        ball.getBall(),
                        ball.getCommentary()
                );

                document.add(new Paragraph(ballText, normalFont));
            }
        }
    }

    private void addTableHeaderCell(PdfPTable table, String text, com.itextpdf.text.Font font, int colSpan) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setColspan(colSpan);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setBackgroundColor(BaseColor.LIGHT_GRAY);
        table.addCell(cell);
    }

    private void addTableCell(PdfPTable table, String text, com.itextpdf.text.Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setPadding(5);
        table.addCell(cell);
    }

    // Excel Report Generation
    public byte[] generateMatchExcelReport(Long matchId) {
        try {
            CricketMatch match = matchRepository.findById(matchId)
                    .orElseThrow(() -> new RuntimeException("Match not found"));

            try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {

                createMatchInfoSheet(workbook, match);
                createScorecardSheet(workbook, match);
                createCommentarySheet(workbook, match);

                workbook.write(baos);
                return baos.toByteArray();
            }
        } catch (Exception e) {
            throw new RuntimeException("Error generating Excel report: " + e.getMessage(), e);
        }
    }

    private void createMatchInfoSheet(XSSFWorkbook workbook, CricketMatch match) {
        XSSFSheet sheet = workbook.createSheet("Match Information");

        int rowNum = 0;
        Row row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue("CRICKET MATCH REPORT");

        row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue("Match Type:");
        row.createCell(1).setCellValue(safe(match.getMatchType()));

        row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue("Venue:");
        row.createCell(1).setCellValue(safe(match.getVenue()));

        row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue("Date:");
        row.createCell(1).setCellValue(match.getMatchDate() != null ? match.getMatchDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")) : "TBD");

        row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue("Teams:");
        row.createCell(1).setCellValue((match.getTeam1() != null ? match.getTeam1().getName() : "TBD") + " vs " + (match.getTeam2() != null ? match.getTeam2().getName() : "TBD"));

        row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue("Toss:");
        row.createCell(1).setCellValue(match.getTossWinner() != null ? match.getTossWinner().getName() + " chose to " + safe(match.getTossDecision()) : "TBD");

        row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue("Result:");
        row.createCell(1).setCellValue(match.getMatchResult() != null ? match.getMatchResult() : "Match in progress");

        for (int i = 0; i < 2; i++) sheet.autoSizeColumn(i);
    }

    private void createScorecardSheet(XSSFWorkbook workbook, CricketMatch match) {
        XSSFSheet sheet = workbook.createSheet("Scorecard");

        int rowNum = 0;
        Row row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue("Team");
        row.createCell(1).setCellValue("Score");
        row.createCell(2).setCellValue("Wickets");
        row.createCell(3).setCellValue("Overs");

        row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue(match.getTeam1() != null ? match.getTeam1().getName() : "Team 1");
        row.createCell(1).setCellValue(match.getTeam1Score() != null ? match.getTeam1Score() : 0);
        row.createCell(2).setCellValue(match.getTeam1Wickets() != null ? match.getTeam1Wickets() : 0);
        row.createCell(3).setCellValue(match.getTeam1Overs() != null ? match.getTeam1Overs() : 0.0);

        row = sheet.createRow(rowNum++);
        row.createCell(0).setCellValue(match.getTeam2() != null ? match.getTeam2().getName() : "Team 2");
        row.createCell(1).setCellValue(match.getTeam2Score() != null ? match.getTeam2Score() : 0);
        row.createCell(2).setCellValue(match.getTeam2Wickets() != null ? match.getTeam2Wickets() : 0);
        row.createCell(3).setCellValue(match.getTeam2Overs() != null ? match.getTeam2Overs() : 0.0);

        for (int i = 0; i < 4; i++) sheet.autoSizeColumn(i);
    }

    private void createCommentarySheet(XSSFWorkbook workbook, CricketMatch match) {
        XSSFSheet sheet = workbook.createSheet("Commentary");

        int rowNum = 0;
        Row headerRow = sheet.createRow(rowNum++);
        headerRow.createCell(0).setCellValue("Innings");
        headerRow.createCell(1).setCellValue("Over");
        headerRow.createCell(2).setCellValue("Ball");
        headerRow.createCell(3).setCellValue("Commentary");

        List<BallByBall> commentary = ballByBallRepository.findByMatchOrderByInningsAscOverAscBallAsc(match);

        for (BallByBall ball : commentary) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(ball.getInnings() != null ? ball.getInnings() : 0);
            row.createCell(1).setCellValue(ball.getOver() != null ? ball.getOver() : 0);
            row.createCell(2).setCellValue(ball.getBall() != null ? ball.getBall() : 0);
            row.createCell(3).setCellValue(ball.getCommentary() != null ? ball.getCommentary() : "No commentary");
        }

        for (int i = 0; i < 4; i++) sheet.autoSizeColumn(i);
    }

    // CSV Report Generation
    public byte[] generateMatchCsvReport(Long matchId) {
        try {
            CricketMatch match = matchRepository.findById(matchId)
                    .orElseThrow(() -> new RuntimeException("Match not found"));

            StringBuilder csv = new StringBuilder();

            csv.append("CRICKET MATCH REPORT\n");
            csv.append("Match Type,").append(safe(match.getMatchType())).append("\n");
            csv.append("Venue,").append(safe(match.getVenue())).append("\n");
            csv.append("Date,").append(match.getMatchDate() != null ? match.getMatchDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")) : "TBD").append("\n");
            csv.append("Teams,").append(match.getTeam1() != null ? match.getTeam1().getName() : "TBD")
               .append(" vs ").append(match.getTeam2() != null ? match.getTeam2().getName() : "TBD").append("\n");
            csv.append("Toss,").append(match.getTossWinner() != null ? match.getTossWinner().getName() + " won toss and chose to " + safe(match.getTossDecision()) : "TBD").append("\n");
            csv.append("Result,").append(match.getMatchResult() != null ? match.getMatchResult() : "Match in progress").append("\n\n");

            csv.append("SCORECARD\n");
            csv.append("Team,Score,Wickets,Overs\n");
            csv.append(match.getTeam1() != null ? match.getTeam1().getName() : "Team 1").append(",")
               .append(match.getTeam1Score() != null ? match.getTeam1Score() : 0).append(",")
               .append(match.getTeam1Wickets() != null ? match.getTeam1Wickets() : 0).append(",")
               .append(match.getTeam1Overs() != null ? match.getTeam1Overs() : 0.0).append("\n");
            csv.append(match.getTeam2() != null ? match.getTeam2().getName() : "Team 2").append(",")
               .append(match.getTeam2Score() != null ? match.getTeam2Score() : 0).append(",")
               .append(match.getTeam2Wickets() != null ? match.getTeam2Wickets() : 0).append(",")
               .append(match.getTeam2Overs() != null ? match.getTeam2Overs() : 0.0).append("\n\n");

            csv.append("COMMENTARY\n");
            csv.append("Innings,Over,Ball,Commentary\n");
            List<BallByBall> commentary = ballByBallRepository.findByMatchOrderByInningsAscOverAscBallAsc(match);
            for (BallByBall ball : commentary) {
                csv.append(ball.getInnings() != null ? ball.getInnings() : 0).append(",")
                   .append(ball.getOver() != null ? ball.getOver() : 0).append(",")
                   .append(ball.getBall() != null ? ball.getBall() : 0).append(",")
                   .append(ball.getCommentary() != null ? ball.getCommentary() : "No commentary").append("\n");
            }

            return csv.toString().getBytes();
        } catch (Exception e) {
            throw new RuntimeException("Error generating CSV report: " + e.getMessage(), e);
        }
    }

    private String safe(String s) {
        return s != null ? s : "";
    }
}
