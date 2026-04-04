// pages/Reports.js
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Download,
  PictureAsPdf,
  TableChart,
  FilterList,
  Refresh,
} from '@mui/icons-material';

const API_BASE_URL = 'http://localhost:8080/api/cricket';

const Reports = () => {
  const [format, setFormat] = useState('pdf');
  const [matches, setMatches] = useState([]);
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [downloadHistory, setDownloadHistory] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Fetch all matches from backend
  const fetchMatches = async () => {
    try {
      setLoadingMatches(true);
      const response = await fetch(`${API_BASE_URL}/matches`);
      if (response.ok) {
        const data = await response.json();
        setMatches(data);
        if (data.length > 0 && !selectedMatchId) {
          setSelectedMatchId(data[0].id);
        }
      } else {
        throw new Error('Failed to load matches');
      }
    } catch (err) {
      setSnackbar({ open: true, message: 'Could not load matches: ' + err.message, severity: 'error' });
    } finally {
      setLoadingMatches(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const formatTypes = [
    { value: 'pdf', label: 'PDF Document', icon: <PictureAsPdf /> },
    { value: 'excel', label: 'Excel Spreadsheet', icon: <TableChart /> },
    { value: 'csv', label: 'CSV Data', icon: <TableChart /> },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'processing': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  // Format match label for dropdown
  const getMatchLabel = (match) => {
    const team1 = match.team1?.name || match.team1Country || 'Team 1';
    const team2 = match.team2?.name || match.team2Country || 'Team 2';
    const status = match.matchStatus || '';
    const date = match.matchDate ? new Date(match.matchDate).toLocaleDateString() : '';
    return `${team1} vs ${team2} — ${status}${date ? ' (' + date + ')' : ''}`;
  };

  // Generate and download a real report from backend
  const handleGenerateReport = async () => {
    if (!selectedMatchId) {
      setSnackbar({ open: true, message: 'Please select a match first.', severity: 'warning' });
      return;
    }

    setGenerating(true);
    const matchLabel = getMatchLabel(matches.find(m => m.id === selectedMatchId) || {});

    try {
      const url = `${API_BASE_URL}/matches/${selectedMatchId}/report/${format}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}: ${response.statusText}`);
      }

      const blob = await response.blob();
      const extensions = { pdf: 'pdf', excel: 'xlsx', csv: 'csv' };
      const filename = `match-report-${selectedMatchId}.${extensions[format]}`;

      // Trigger browser download
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);

      // Record in download history
      const entry = {
        id: Date.now(),
        name: matchLabel,
        format: format.toUpperCase(),
        date: new Date().toLocaleDateString(),
        status: 'completed',
      };
      setDownloadHistory(prev => [entry, ...prev]);
      setSnackbar({ open: true, message: `${format.toUpperCase()} report downloaded successfully!`, severity: 'success' });

    } catch (err) {
      console.error('Report generation failed:', err);
      setSnackbar({ open: true, message: 'Failed to generate report: ' + err.message, severity: 'error' });

      const entry = {
        id: Date.now(),
        name: matchLabel,
        format: format.toUpperCase(),
        date: new Date().toLocaleDateString(),
        status: 'failed',
      };
      setDownloadHistory(prev => [entry, ...prev]);
    } finally {
      setGenerating(false);
    }
  };

  // Re-download an existing history entry
  const handleReDownload = async (entry) => {
    const match = matches.find(m => m.id === selectedMatchId);
    if (!match) {
      setSnackbar({ open: true, message: 'Select the match again to re-download.', severity: 'warning' });
      return;
    }
    handleGenerateReport();
  };

  const completedCount = downloadHistory.filter(r => r.status === 'completed').length;
  const failedCount = downloadHistory.filter(r => r.status === 'failed').length;

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold" color="primary">
        Reports & Analytics
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
        Generate and download comprehensive cricket analytics reports
      </Typography>

      <Grid container spacing={3}>
        {/* Report Generator */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Generate New Report
            </Typography>
            <Grid container spacing={3}>
              {/* Match Selector */}
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Select Match</InputLabel>
                  <Select
                    value={selectedMatchId}
                    label="Select Match"
                    onChange={(e) => setSelectedMatchId(e.target.value)}
                    disabled={loadingMatches}
                    startAdornment={loadingMatches ? <CircularProgress size={18} sx={{ mr: 1 }} /> : null}
                  >
                    {matches.length === 0 && !loadingMatches && (
                      <MenuItem disabled>No matches found — add a match first</MenuItem>
                    )}
                    {matches.map(match => (
                      <MenuItem key={match.id} value={match.id}>
                        {getMatchLabel(match)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Format Selector */}
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Format</InputLabel>
                  <Select
                    value={format}
                    label="Format"
                    onChange={(e) => setFormat(e.target.value)}
                  >
                    {formatTypes.map(f => (
                      <MenuItem key={f.value} value={f.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {f.icon}
                          {f.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <Download />}
                  onClick={handleGenerateReport}
                  disabled={generating || !selectedMatchId || loadingMatches}
                  sx={{ minWidth: 200 }}
                >
                  {generating ? 'Generating...' : 'Generate & Download'}
                </Button>
                <Tooltip title="Refresh matches list">
                  <IconButton onClick={fetchMatches} disabled={loadingMatches}>
                    <Refresh />
                  </IconButton>
                </Tooltip>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Stats Panel */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Session Stats
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Card sx={{ bgcolor: 'primary.main', color: 'white', textAlign: 'center' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h4" fontWeight="bold">
                      {matches.length}
                    </Typography>
                    <Typography variant="body2">
                      Available Matches
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card sx={{ bgcolor: 'success.main', color: 'white', textAlign: 'center' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h4" fontWeight="bold">
                      {completedCount}
                    </Typography>
                    <Typography variant="body2">
                      Downloaded
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card sx={{ bgcolor: 'info.main', color: 'white', textAlign: 'center' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h4" fontWeight="bold">
                      {matches.filter(m => m.matchStatus === 'COMPLETED').length}
                    </Typography>
                    <Typography variant="body2">
                      Completed Matches
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card sx={{ bgcolor: 'error.main', color: 'white', textAlign: 'center' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h4" fontWeight="bold">
                      {failedCount}
                    </Typography>
                    <Typography variant="body2">
                      Failed
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Download History Table */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight="bold">
                Download History (This Session)
              </Typography>
              <Chip label={`${downloadHistory.length} reports`} variant="outlined" />
            </Box>

            {downloadHistory.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography variant="body1" color="text.secondary">
                  No reports generated yet. Select a match and click "Generate & Download".
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Match</TableCell>
                      <TableCell>Format</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {downloadHistory.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {report.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={report.format}
                            size="small"
                            variant="outlined"
                            icon={report.format === 'PDF' ? <PictureAsPdf fontSize="small" /> : <TableChart fontSize="small" />}
                          />
                        </TableCell>
                        <TableCell>{report.date}</TableCell>
                        <TableCell>
                          <Chip
                            label={report.status}
                            color={getStatusColor(report.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Download Again">
                            <IconButton
                              color="primary"
                              disabled={report.status !== 'completed' || generating}
                              onClick={handleReDownload}
                            >
                              <Download />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Reports;