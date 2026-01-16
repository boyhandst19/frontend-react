"use client";
import React, { useState } from "react";
import { TableVirtuoso } from "react-virtuoso";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import apiResponse from "./api/apiResponse.json";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { InputAdornment, Stack, Typography } from "@mui/material";

function currencyFormat(amount: number | string): string {
  if (typeof amount === "string")
    amount = parseFloat(amount.replace(/[^\d.-]/g, ""));
  if (isNaN(amount)) return "";
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD" }).replace("$", "");
}

export default function Home() {
  const [tab, setTab] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogData, setDialogData] = useState({});

  const pages = apiResponse?.data?.pages;
  const currentPage = pages[tab];

  const [rows, setRows] = useState(
    currentPage.items.map((item) => ({
      ...item,
      chargeDate: item.chargeDate,
      match:
        item.matchOptions.find((opt) => opt.id === item.selected)?.value || "",
    }))
  );

  // --- Virtuoso MUI Components Mapping ---
  const VirtuosoTableComponents = {
    Scroller: React.forwardRef((props, ref) => (
      <TableContainer component={Paper} {...props} ref={ref} />
    )),
    Table: (props) => (
      <Table
        {...props}
        size="small"
        sx={{ borderCollapse: "separate", tableLayout: "fixed" }}
      />
    ),
    TableHead: React.forwardRef((props, ref) => (
      <TableHead {...props} ref={ref} />
    )),
    TableRow: ({ item: _item, ...props }) => <TableRow {...props} />,
    TableBody: React.forwardRef((props, ref) => (
      <TableBody {...props} ref={ref} />
    )),
  };

  const handleTabChange = (e, v) => {
    setTab(v);
    setRows(
      pages[v].items.map((item) => ({
        ...item,
        chargeDate: item.chargeDate,
        match:
          item.matchOptions.find((opt) => opt.id === item.selected)?.value ||
          "",
      }))
    );
  };

  const handleDialogOpen = (particular) => {
    // setDialogParticular(particular);
    setDialogData({ itemName: particular });
    setDialogOpen(true);
  };

  const handleDialogClose = () => setDialogOpen(false);

  const handleMatchChange = (idx: number, value) => {
    setRows((prevRows) =>
      prevRows.map((row, i) => (i === idx ? { ...row, match: value } : row))
    );
  };

  const handleDateChange = (idx, value) => {
    setRows((prevRows) =>
      prevRows.map((row, i) =>
        i === idx
          ? {
              ...row,
              chargeDate: value
                ? dayjs(value).format("DD/MM/YYYY")
                : row.chargeDate,
            }
          : row
      )
    );
  };

  // Fixed Header for Virtuoso
  const fixedHeaderContent = () => (
    <TableRow sx={{ bgcolor: "#d1f0e1" }}>
      <TableCell sx={{ width: 150, bgcolor: "#d1f0e1", fontWeight: "bold" }}>
        Charge Date
      </TableCell>
      <TableCell sx={{ width: 200, bgcolor: "#d1f0e1", fontWeight: "bold" }}>Particulars</TableCell>
      <TableCell sx={{ width: 220, bgcolor: "#d1f0e1", fontWeight: "bold" }}>
        Match Items
      </TableCell>
      <TableCell sx={{ width: 140, bgcolor: "#d1f0e1", fontWeight: "bold" }}>
        Amount
      </TableCell>
    </TableRow>
  );

  // Row Renderer for Virtuoso
  const rowContent = (idx, row) => {
    const matchExact =
      row.match.trim().toUpperCase() === row.particularsEn.trim().toUpperCase();
    return (
      <React.Fragment>
        <TableCell>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              value={dayjs(row.chargeDate, "DD/MM/YYYY")}
              onChange={(val) => handleDateChange(idx, val)}
              format="DD/MM/YYYY"
              slotProps={{ textField: { size: "small" } }}
            />
          </LocalizationProvider>
        </TableCell>
        <TableCell>
          <TextField
            inputMode="none"
            size="small"
            fullWidth
            value={row.particularsEn}
            slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => handleDialogOpen(row.particularsEn)}
                  >
                    <AddCircleOutlineIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              )
            },
          }}/>
        </TableCell>
        <TableCell>
          <TextField
            select
            size="small"
            fullWidth
            value={row.match}
            onChange={(e) => handleMatchChange(idx, e.target.value)}
            sx={{ bgcolor: matchExact ? undefined : "#ffebee" }}
          >
            {row.matchOptions.map((opt) => (
              <MenuItem key={opt.id} value={opt.value}>
                {opt.value}
              </MenuItem>
            ))}
          </TextField>
        </TableCell>
        <TableCell align="right">
          <TextField
            inputMode="none"
            size="small"
            fullWidth
            value={currencyFormat(row.netAmount)}
            slotProps={{
            input: {
              startAdornment: <InputAdornment position="start">$</InputAdornment>,
            },
          }} />
          </TableCell>
      </React.Fragment>
    );
  };

  return (
    <Box sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{
          bgcolor: "#aee9d1",
          p: 2,
          mb: 2,
          display: "flex",
          alignItems: "center",
        }}
      >
        {/* <img src="/logo.png" alt="logo" style={{ height: 40, marginRight: 16 }} /> */}
        <span style={{ fontWeight: 700, fontSize: 24 }}>MediConCen</span>
      </Box>

      <Box sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}>
        <span style={{ fontWeight: 700, fontSize: 24, color: "#5bad84" }}>Scan Results</span>
      </Box>

      <Box>
        <Tabs value={tab} onChange={handleTabChange}>
          {pages.map((_, i) => (
            <Tab sx={{ fontWeight: 700, "&.Mui-selected": { color: "#99d4b7" } }} key={i} label={`PAGE ${i + 1}`} />
          ))}
        </Tabs>
      </Box>

      <Box sx={{ display: "flex", gap: 2, flex: 1, overflow: "hidden" }}>
        {/* Left Side: Preview */}
        <Box sx={{ flex: 1, minWidth: 1 / 2 }}>
          <img
            src={currentPage.fileName}
            alt="Preview"
            style={{ width: "100%", border: "1px solid #ccc", borderRadius: 4 }}
          />
        </Box>

        {/* Right Side: Virtualized Table */}
        <Box sx={{ flex: 2, border: "2px solid #ccc", borderRadius: 2 }}>
          <TableVirtuoso
            style={{ height: "100%" }}
            data={rows}
            components={VirtuosoTableComponents}
            fixedHeaderContent={fixedHeaderContent}
            itemContent={rowContent}
          />
        </Box>
      </Box>

      <Dialog 
        open={dialogOpen} 
        onClose={handleDialogClose} 
        maxWidth="sm" 
        fullWidth
        sx={{ borderRadius: 2, p: 1 }}
      >
        <DialogTitle sx={{ pb: 0, fontWeight: 700, color: "#333" }}>
          Add New Particular
        </DialogTitle>

        <DialogContent>
          <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
            To add this new particular to database
          </Typography>
          <Stack spacing={2} sx={{ mt: 2 }}>
            {/* Read-only Item Name section */}
            <Box>
              <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
                Item Name
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 600, borderBottom: "1px solid #ccc", pb: 1 }}>
                {dialogData?.itemName || "Room Charges"}
              </Typography>
            </Box>

            <TextField
              label="Hospital Int Code"
              variant="standard"
              fullWidth
              // value={formData.hospitalIntCode}
              // onChange={handleInputChange("hospitalIntCode")}
            />

            <TextField
              select
              label="Fee For"
              variant="standard"
              fullWidth
              // value={formData.feeFor}
              // onChange={handleInputChange("feeFor")}
            >
              <MenuItem value="Room">Room</MenuItem>
              <MenuItem value="Service">Service</MenuItem>
              <MenuItem value="Consultation">Consultation</MenuItem>
            </TextField>

            {[1, 2, 3, 4, 5].map((num) => (
              <TextField
                key={num}
                label={`Benefit Type ${num}`}
                variant="standard"
                fullWidth
                // value={(formData as any)[`benefitType${num}`]}
                // onChange={handleInputChange(`benefitType${num}` as keyof ParticularFormData)}
              />
            ))}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button 
            onClick={handleDialogClose} 
            sx={{ color: "#F88d44", fontWeight: 700 }}
          >
            CANCEL
          </Button>
          <Button 
            onClick={() => {
              handleDialogClose();
            }} 
            sx={{ color: "#F88d44", fontWeight: 700 }}
          >
            ADD
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
