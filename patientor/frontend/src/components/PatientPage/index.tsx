import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { PatientDetails, Diagnosis } from "../../types";
import patientService from "../../services/patients";
import EntryDetails from "./EntryDetails";
import axios from "axios";
import { Button } from "@mui/material";
import AddEntryForm from "./AddEntryForms";
import type { NewEntry, ApiError } from "../../types";

interface Props {
    diagnoses: Diagnosis[];
}

const PatientPage = ({ diagnoses }: Props) => {
  const { id } = useParams();
  const [patient, setPatient] = useState<PatientDetails>();
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatient = async () => {
        if (id) {
        const patient = await patientService.getById(id);
        setPatient(patient);
        }
    };

    void fetchPatient();
  }, [id]);

  if (!patient) {
    return <div>Fetching patient...</div>;
  }

  const openEntryForm = () => {
    setError("");
    setShowEntryForm(true);
  };

  const closeEntryForm = () => {
    setError("");
    setShowEntryForm(false);
  };

  const submitNewEntry = async (values: NewEntry) => {
    if (!patient) {
      return;
    }

    try {
      setError("");

      const newEntry = await patientService.addEntry(
        patient.id,
        values
      );

      setPatient(previousPatient => {
        if (!previousPatient) {
          return previousPatient;
        }

        return {
          ...previousPatient,
          entries: [
            ...previousPatient.entries,
            newEntry
          ]
        };
      });

      closeEntryForm();

    } catch (error: unknown) {
      if (axios.isAxiosError<ApiError>(error)) {
        const responseError = error.response?.data?.error;

        if (Array.isArray(responseError)) {
          const errorMessage = responseError
            .map(issue =>
              `${issue.path.join(".")}: ${issue.message}`
            )
            .join("; ");

          setError(errorMessage);
        } else if (typeof responseError === "string") {
          setError(responseError);
        } else {
          setError("Failed to add entry");
        }
      } else {
        setError("Something went wrong");
      }
    }
  };

  return (
    <div>
      <h2>{patient.name}</h2>
      <div>ssn: {patient.ssn}</div>
      <div>occupation: {patient.occupation}</div>
      <div>date of birth: {patient.dateOfBirth}</div>
      <div>gender: {patient.gender}</div>

      <h3>Entries</h3>

      {showEntryForm ? (
        <AddEntryForm
          onSubmit={submitNewEntry}
          onCancel={closeEntryForm}
          error={error}
          diagnoses={diagnoses}
        />
      ) : (
        <Button
          variant="contained"
          onClick={openEntryForm}
          sx={{ marginBottom: 2 }}
        >
          Add New Entry
        </Button>
      )}

      {patient.entries.map(entry => (
        <EntryDetails
          key={entry.id}
          entry={entry}
          diagnoses={diagnoses}
        />
      ))}

    </div>
  );
};

export default PatientPage;