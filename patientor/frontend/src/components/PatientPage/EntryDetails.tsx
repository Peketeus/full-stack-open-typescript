import type { Entry, HealthCheckEntry, HospitalEntry, OccupationalHealthcareEntry, Diagnosis } from "../../types";

import { Box } from "@mui/material";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import FavoriteIcon from "@mui/icons-material/Favorite";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import WorkIcon from "@mui/icons-material/Work";

const assertNever = (value: never): never => {
  throw new Error(
    `Unhandled entry type: ${JSON.stringify(value)}`
  );
};

const healthRatingColors = {
  0: "green",
  1: "yellow",
  2: "orange",
  3: "red"
};

interface Props {
  entry: Entry;
  diagnoses: Diagnosis[];
}

interface DiagnosisListProps {
  entry: Entry;
  diagnoses: Diagnosis[];
}

const DiagnosisList = ({ entry, diagnoses }: DiagnosisListProps) => {
  if (!entry.diagnosisCodes?.length) {
    return null;
  }

  return (
    <ul>
      {entry.diagnosisCodes.map(code => {
        const diagnosis = diagnoses.find(d => d.code === code);

        return (
          <li key={code}>
            {code} {diagnosis?.name}
          </li>
        );
      })}
    </ul>
  );
};

const HealthCheckDetails = ({ entry, diagnoses }: { entry: HealthCheckEntry; diagnoses: Diagnosis[]; }) => {
  return (
    <Box
      sx={{
        border: "1px solid",
        borderRadius: 2,
        padding: 2,
        marginBottom: 1
      }}
    >
      <div>
        {entry.date} <MedicalServicesIcon />
      </div>

      <div>
        <i>{entry.description}</i>
      </div>

      <DiagnosisList entry={entry} diagnoses={diagnoses} />

      <FavoriteIcon
        sx={{ color: healthRatingColors[entry.healthCheckRating] }}
      />

      <div>Diagnosed by {entry.specialist}</div>
    </Box>
  );
};

const HospitalDetails = ({ entry, diagnoses }: { entry: HospitalEntry; diagnoses: Diagnosis[]; }) => {
  return (
    <Box
      sx={{
        border: "1px solid",
        borderRadius: 2,
        padding: 2,
        marginBottom: 1
      }}
    >
      <div>
        {entry.date} <LocalHospitalIcon />
      </div>

      <div>
        <i>{entry.description}</i>
      </div>

      <DiagnosisList entry={entry} diagnoses={diagnoses} />

      <div>Discharge date: {entry.discharge.date}</div>
      <div>Discharge criteria: {entry.discharge.criteria}</div>

      <div>Diagnosed by {entry.specialist}</div>
    </Box>
  );
};

const OccupationalHealthcareDetails = (
  { entry, diagnoses }: { entry: OccupationalHealthcareEntry; diagnoses: Diagnosis[]; }
) => {
  return (
    <Box
      sx={{
        border: "1px solid",
        borderRadius: 2,
        padding: 2,
        marginBottom: 1
      }}
    >
      <div>
        {entry.date} <WorkIcon /> <i>{entry.employerName}</i>
      </div>

      <div>
        <i>{entry.description}</i>
      </div>

      <DiagnosisList entry={entry} diagnoses={diagnoses} />

      {entry.sickLeave && (
        <div>
          Sick leave: {entry.sickLeave.startDate} – {entry.sickLeave.endDate}
        </div>
      )}

      <div>Diagnosed by {entry.specialist}</div>
    </Box>
  );
};

const EntryDetails = ({ entry, diagnoses }: Props) => {
  switch (entry.type) {
    case "HealthCheck":
      return <HealthCheckDetails entry={entry} diagnoses={diagnoses} />;

    case "Hospital":
      return <HospitalDetails entry={entry} diagnoses={diagnoses} />;

    case "OccupationalHealthcare":
      return <OccupationalHealthcareDetails entry={entry} diagnoses={diagnoses} />;

    default:
      return assertNever(entry);
  }
};

export default EntryDetails;