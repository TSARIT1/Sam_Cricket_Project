// pages/Reports.js
import React, { useState } from 'react';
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
  TextField,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Download,
  PictureAsPdf,
  TableChart,
  BarChart,
  DateRange,
  FilterList,
} from '@mui/icons-material';

const Reports = () => {
  const [reportType, setReportType] = useState('match');
  const [format, setFormat] = useState('pdf');
  const [dateRange, setDateRange] = useState('last7days');

  // Sample reports data
  const generatedReports = [
    {
      id: 1,
      name: 'IND vs AUS Match Analysis',
      type: 'match',
      date: '2024-03-15',
      size: '2.4 MB',
      status: 'completed',
    },
    {
      id: 2,
      name: 'Player Performance Q1 2024',
      type: 'player',
      date: '2024-03-10',
      size: '1.8 MB',
      status: 'completed',
    },
    {
      id: 3,
      name: 'Team Statistics Report',
      type: 'team',
      date: '2024-03-08',
      size: '3.2 MB',
      status: 'completed',
    },
    {
      id: 4,
      name: 'Tournament Analysis 2024',
      type: 'tournament',
      date: '2024-03-05',
      size: '4.1 MB',
      status: 'processing',
    },
  ];

  const reportTypes = [
    { value: 'match', label: 'Match Analysis' },
    { value: 'player', label: 'Player Performance' },
    { value: 'team', label: 'Team Statistics' },
    { value: 'tournament', label: 'Tournament Analysis' },
    { value: 'comparison', label: 'Player Comparison' },
  ];

  const formatTypes = [
    { value: 'pdf', label: 'PDF Document', icon: <PictureAsPdf /> },
    { value: 'excel', label: 'Excel Spreadsheet', icon: <TableChart /> },
    { value: 'csv', label: 'CSV Data', icon: <TableChart /> },
  ];

  const dateRanges = [
    { value: 'last7days', label: 'Last 7 Days' },
    { value: 'last30days', label: 'Last 30 Days' },
    { value: 'last90days', label: 'Last 90 Days' },
    { value: 'custom', label: 'Custom Range' },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'processing': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const handleGenerateReport = () => {
    // Implement report generation logic
    console.log('Generating report...');
  };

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
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Report Type</InputLabel>
                  <Select
                    value={reportType}
                    label="Report Type"
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    {reportTypes.map(type => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Format</InputLabel>
                  <Select
                    value={format}
                    label="Format"
                    onChange={(e) => setFormat(e.target.value)}
                  >
                    {formatTypes.map(format => (
                      <MenuItem key={format.value} value={format.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {format.icon}
                          {format.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Date Range</InputLabel>
                  <Select
                    value={dateRange}
                    label="Date Range"
                    onChange={(e) => setDateRange(e.target.value)}
                  >
                    {dateRanges.map(range => (
                      <MenuItem key={range.value} value={range.value}>
                        {range.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              {dateRange === 'custom' && (
                <>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="From Date"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="To Date"
                      type="date"
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                </>
              )}
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<Download />}
                  onClick={handleGenerateReport}
                  sx={{ minWidth: 200 }}
                >
                  Generate Report
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Report Statistics
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Card sx={{ bgcolor: 'primary.main', color: 'white', textAlign: 'center' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h4" fontWeight="bold">
                      24
                    </Typography>
                    <Typography variant="body2">
                      Reports Generated
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card sx={{ bgcolor: 'success.main', color: 'white', textAlign: 'center' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h4" fontWeight="bold">
                      18
                    </Typography>
                    <Typography variant="body2">
                      Completed
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card sx={{ bgcolor: 'warning.main', color: 'white', textAlign: 'center' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h4" fontWeight="bold">
                      3
                    </Typography>
                    <Typography variant="body2">
                      Processing
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6}>
                <Card sx={{ bgcolor: 'error.main', color: 'white', textAlign: 'center' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h4" fontWeight="bold">
                      3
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

        {/* Generated Reports Table */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" fontWeight="bold">
                Generated Reports
              </Typography>
              <Button startIcon={<FilterList />} variant="outlined">
                Filter
              </Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Report Name</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Date Generated</TableCell>
                    <TableCell>Size</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {generatedReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {report.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={reportTypes.find(t => t.value === report.type)?.label || report.type}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{report.date}</TableCell>
                      <TableCell>{report.size}</TableCell>
                      <TableCell>
                        <Chip
                          label={report.status}
                          color={getStatusColor(report.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Download Report">
                          <IconButton
                            color="primary"
                            disabled={report.status !== 'completed'}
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
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;