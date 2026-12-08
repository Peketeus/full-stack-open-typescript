import patientsService from '../services/patientsService.ts';
import { NewPatientSchema, toNewEntry } from '../utils.ts';
import express, { type Request, type Response, type NextFunction } from 'express';
import type { NewPatient, Patient } from '../types.ts';
import { z } from 'zod';

const router = express.Router();

const newPatientParser = (req: Request, _res: Response, next: NextFunction) => {
  try {
    req.body = NewPatientSchema.parse(req.body);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

const errorMiddleware = (error: unknown, _req: Request, res: Response, next: NextFunction) => { 
  if (error instanceof z.ZodError) {
    res.status(400).send({ error: error.issues });
  } else {
    next(error);
  }
};

router.get('/:id', (req, res) => {
  const patient = patientsService.findById(String(req.params.id));

  console.log('Searching for patient', patient);

  if (patient) {
    res.send(patient);
  } else {
    res.sendStatus(404);
  }
});

router.get('/', (_req, res) => {
  console.log('Getting patients from patientsService');
  res.json(patientsService.getPatients());
});

router.post('/', newPatientParser, (req: Request<unknown, unknown, NewPatient>, res: Response<Patient>) => {
  console.log('Adding new patient');
  const addedPatient = patientsService.addPatient(req.body);
  res.status(200).json(addedPatient);
});

router.post('/:id/entries', (req, res) => {
  try {
    const newEntry = toNewEntry(req.body);

    const addedEntry = patientsService.addEntry(
      req.params.id,
      newEntry
    );

    if (!addedEntry) {
      return res.status(404).send({
        error: 'Patient not found'
      });
    }

    console.log('Adding an entry to patient...');

    return res.status(200).json(addedEntry);

  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return res.status(400).send({
        error: error.issues
      });
    }

    return res.status(500).send({
      error: 'Something went wrong'
    });
  }
});

router.use(errorMiddleware);

export default router;