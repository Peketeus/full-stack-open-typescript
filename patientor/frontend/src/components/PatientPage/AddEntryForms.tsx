import { useState } from "react";
import type { SubmitEvent } from "react";
import { Box, TextField, MenuItem, Typography, Checkbox, FormControlLabel, Button, Alert, FormControl, InputLabel, Select, OutlinedInput, Chip } from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import type { EntryType, NewEntry, HealthCheckRating, Diagnosis } from "../../types";

const entryTypes: { value: EntryType; label: string }[] = [
  { value: "HealthCheck", label: "Health Check" },
  { value: "OccupationalHealthcare", label: "Occupational Healthcare" },
  { value: "Hospital", label: "Hospital" }
];

const healthCheckRatings: {
  value: HealthCheckRating;
  label: string;
}[] = [
  { value: 0, label: "0 — Healthy" },
  { value: 1, label: "1 — Low Risk" },
  { value: 2, label: "2 — High Risk" },
  { value: 3, label: "3 — Critical Risk" }
];

interface Props {
  onSubmit: (values: NewEntry) => void;
  onCancel: () => void;
  error?: string;
  diagnoses: Diagnosis[];
}

const AddEntryForm = ({ onSubmit, onCancel, error, diagnoses }: Props) => {
  const [entryType, setEntryType] =
    useState<EntryType>("HealthCheck");

  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [specialist, setSpecialist] = useState("");
  const [diagnosisCodes, setDiagnosisCodes] = useState<Array<Diagnosis["code"]>>([]);

  // HealthCheck
  const [healthCheckRating, setHealthCheckRating] = useState<HealthCheckRating>(0);

  // Hospital
  const [dischargeDate, setDischargeDate] = useState("");
  const [dischargeCriteria, setDischargeCriteria] = useState("");

  // OccupationalHealthcare
  const [employerName, setEmployerName] = useState("");
  const [includeSickLeave, setIncludeSickLeave] = useState(false);
  const [sickLeaveStartDate, setSickLeaveStartDate] = useState("");
  const [sickLeaveEndDate, setSickLeaveEndDate] = useState("");

  const handleDiagnosisChange = (
    event: SelectChangeEvent<Array<Diagnosis["code"]>>
  ) => {
    const { value } = event.target;

    setDiagnosisCodes(
      typeof value === "string"
        ? value.split(",")
        : value
    );
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const baseEntry = {
      date,
      description,
      specialist,
      diagnosisCodes
    };

    switch (entryType) {
      case "HealthCheck":
        onSubmit({
          ...baseEntry,
          type: "HealthCheck",
          healthCheckRating
        });

        break;

      case "Hospital":
        onSubmit({
          ...baseEntry,
          type: "Hospital",
          discharge: {
            date: dischargeDate,
            criteria: dischargeCriteria
          }
        });

        break;

      case "OccupationalHealthcare":
        onSubmit({
          ...baseEntry,
          type: "OccupationalHealthcare",
          employerName,
          ...(includeSickLeave && {
            sickLeave: {
              startDate: sickLeaveStartDate,
              endDate: sickLeaveEndDate
            }
          })
        });

        break;
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        border: "1px dashed",
        padding: 2,
        marginY: 2,
        display: "flex",
        flexDirection: "column",
        gap: 2
      }}
    >
      <Typography variant="h6">
        New Entry
      </Typography>

      {error && (
        <Alert severity="error">
          {error}
        </Alert>
      )}

      <TextField
        select
        fullWidth
        label="Entry type"
        value={entryType}
        onChange={({ target }) => {
          const selectedType = entryTypes.find(
            option => option.value === target.value
          );

          if (selectedType) {
            setEntryType(selectedType.value);
          }
        }}
      >
        {entryTypes.map(option => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        fullWidth
        required
        label="Date"
        type="date"
        slotProps={{
          inputLabel: {
            shrink: true
          }
        }}
        value={date}
        onChange={({ target }) => setDate(target.value)}
      />

      <TextField
        fullWidth
        required
        label="Description"
        value={description}
        onChange={({ target }) => setDescription(target.value)}
      />

      <TextField
        fullWidth
        required
        label="Specialist"
        value={specialist}
        onChange={({ target }) => setSpecialist(target.value)}
      />

      <FormControl fullWidth>
        <InputLabel id="diagnosis-codes-label">
          Diagnosis codes
        </InputLabel>

        <Select
          labelId="diagnosis-codes-label"
          id="diagnosis-codes"
          multiple
          value={diagnosisCodes}
          onChange={handleDiagnosisChange}
          input={<OutlinedInput label="Diagnosis codes" />}
          renderValue={(selected) => (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 0.5
              }}
            >
              {selected.map(code => (
                <Chip
                  key={code}
                  label={code}
                  size="small"
                />
              ))}
            </Box>
          )}
        >
          {diagnoses.map(diagnosis => (
            <MenuItem
              key={diagnosis.code}
              value={diagnosis.code}
            >
              {diagnosis.code} — {diagnosis.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* HealthCheck */}

      {entryType === "HealthCheck" && (
        <TextField
          select
          fullWidth
          required
          label="Health Check Rating"
          value={healthCheckRating}
          onChange={({ target }) => {
            const selectedRating = healthCheckRatings.find(
              option => option.value === Number(target.value)
            );

            if (selectedRating) {
              setHealthCheckRating(selectedRating.value);
            }
          }}
        >
          {healthCheckRatings.map(option => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      )}

      {/* Hospital */}

      {entryType === "Hospital" && (
        <>
          <TextField
            fullWidth
            required
            label="Discharge date"
            type="date"
            slotProps={{
              inputLabel: {
                shrink: true
              }
            }}
            value={dischargeDate}
            onChange={({ target }) =>
              setDischargeDate(target.value)
            }
          />

          <TextField
            fullWidth
            required
            label="Discharge criteria"
            value={dischargeCriteria}
            onChange={({ target }) =>
              setDischargeCriteria(target.value)
            }
          />
        </>
      )}

      {/* OccupationalHealthcare */}

      {entryType === "OccupationalHealthcare" && (
        <>
          <TextField
            fullWidth
            required
            label="Employer name"
            value={employerName}
            onChange={({ target }) =>
              setEmployerName(target.value)
            }
          />

          <FormControlLabel
            label="Include sick leave"
            control={
              <Checkbox
                checked={includeSickLeave}
                onChange={({ target }) =>
                  setIncludeSickLeave(target.checked)
                }
              />
            }
          />

          {includeSickLeave && (
            <>
              <TextField
                fullWidth
                required
                label="Sick leave start date"
                type="date"
                slotProps={{
                  inputLabel: {
                    shrink: true
                  }
                }}
                value={sickLeaveStartDate}
                onChange={({ target }) =>
                  setSickLeaveStartDate(target.value)
                }
              />

              <TextField
                fullWidth
                required
                label="Sick leave end date"
                type="date"
                slotProps={{
                  inputLabel: {
                    shrink: true
                  }
                }}
                value={sickLeaveEndDate}
                onChange={({ target }) =>
                  setSickLeaveEndDate(target.value)
                }
              />
            </>
          )}
        </>
      )}
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button
          type="submit"
          variant="contained"
        >
          Add
        </Button>

        <Button
          type="button"
          variant="outlined"
          onClick={onCancel}
        >
          Cancel
        </Button>
      </Box>
    </Box>
  );
};

export default AddEntryForm;