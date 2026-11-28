// Patient records and therapy session scheduling for the admin panel.
// Everything here is health information: every route needs the admin login,
// and nothing is exposed to the public website.
import mongoose from 'mongoose';

export const PATIENT_STATUSES = ['active', 'paused', 'completed'];
export const SESSION_STATUSES = ['scheduled', 'completed', 'missed', 'cancelled'];

const MAX_DURATION_MINUTES = 240;
const MAX_REPEAT_WEEKS = 26;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function toJsonWithId(schema) {
  schema.set('toJSON', {
    transform: (_document, returnedObject) => {
      returnedObject.id = returnedObject._id.toString();
      delete returnedObject._id;
    },
  });
}

function isTimeZone(value) {
  if (!value) return true;
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const text = (maxlength) => ({ type: String, default: '', trim: true, maxlength });

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    age: text(20),
    gender: text(20),
    guardianName: text(120),
    phone: text(40),
    email: { ...text(160), lowercase: true },
    country: text(80),
    // IANA name such as Asia/Dubai, used to show session times in local time
    timezone: { ...text(60), validate: isTimeZone },
    concerns: text(2000),
    goals: text(4000),
    notes: text(8000),
    status: { type: String, enum: PATIENT_STATUSES, default: 'active' },
    startDate: { type: Date, default: null },
    // The website inquiry this record was created from, if any
    inquiryId: text(40),
  },
  { timestamps: true, versionKey: false },
);

const therapySessionSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    startAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 45, min: 10, max: MAX_DURATION_MINUTES },
    status: { type: String, enum: SESSION_STATUSES, default: 'scheduled' },
    // Rendered as a link in the admin panel, so only web addresses are allowed
    meetingLink: {
      ...text(500),
      validate: (value) => !value || /^https?:\/\//i.test(value),
    },
    notes: text(4000),
  },
  { timestamps: true, versionKey: false },
);

toJsonWithId(patientSchema);
toJsonWithId(therapySessionSchema);

const Patient = mongoose.model('Patient', patientSchema);
const TherapySession = mongoose.model('TherapySession', therapySessionSchema);

const PATIENT_FIELDS = [
  'name', 'age', 'gender', 'guardianName', 'phone', 'email', 'country',
  'timezone', 'concerns', 'goals', 'notes', 'status', 'startDate', 'inquiryId',
];
const SESSION_FIELDS = ['startAt', 'durationMinutes', 'status', 'meetingLink', 'notes'];

function pick(body = {}, keys) {
  const fields = {};
  for (const key of keys) {
    if (body[key] !== undefined) fields[key] = body[key];
  }
  if (fields.startDate === '') fields.startDate = null;
  return fields;
}

// Returns the first scheduled session that overlaps any of the new time slots
async function findClash(slots, durationMinutes, ignoreId) {
  const starts = slots.map((slot) => slot.getTime());
  const query = {
    status: 'scheduled',
    startAt: {
      $gt: new Date(Math.min(...starts) - MAX_DURATION_MINUTES * 60000),
      $lt: new Date(Math.max(...starts) + durationMinutes * 60000),
    },
  };
  if (ignoreId) query._id = { $ne: ignoreId };
  const nearby = await TherapySession.find(query).sort({ startAt: 1 }).populate('patientId', 'name');

  return nearby.find((other) => {
    const otherStart = other.startAt.getTime();
    const otherEnd = otherStart + other.durationMinutes * 60000;
    return starts.some((start) => start < otherEnd && start + durationMinutes * 60000 > otherStart);
  });
}

function sendClash(response, clash) {
  const when = clash.startAt.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  return response.status(409).json({
    error: `This time overlaps ${clash.patientId?.name || 'another patient'}'s session on ${when} IST.`,
  });
}

function sendSaveError(error, response, next) {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    const fields = error.errors ? Object.keys(error.errors).join(', ') : error.path;
    return response.status(400).json({ error: `Please check these fields: ${fields}.` });
  }
  return next(error);
}

export function registerPatientRoutes(app, authenticateToken) {
  // On a live server the built-in default password and token secret are
  // public in the source code, so patient records stay locked without both.
  function requireSecureLogin(_request, response, next) {
    const live = process.env.NODE_ENV === 'production' || process.env.VERCEL;
    if (live && (!process.env.JWT_SECRET || !process.env.ADMIN_PASSWORD)) {
      return response.status(503).json({
        error: 'Patient records are locked. Set JWT_SECRET and ADMIN_PASSWORD in the server settings, then redeploy.',
      });
    }
    return next();
  }
  const guard = [authenticateToken, requireSecureLogin];

  const findById = (Model, id) => (mongoose.isValidObjectId(id) ? Model.findById(id) : null);

  app.get('/api/admin/patients', guard, async (_request, response, next) => {
    try {
      response.json(await Patient.find().sort({ name: 1 }));
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/admin/patients', guard, async (request, response, next) => {
    try {
      response.status(201).json(await Patient.create(pick(request.body, PATIENT_FIELDS)));
    } catch (error) {
      sendSaveError(error, response, next);
    }
  });

  app.put('/api/admin/patients/:id', guard, async (request, response, next) => {
    try {
      const patient = await findById(Patient, request.params.id);
      if (!patient) return response.status(404).json({ error: 'Patient not found.' });
      patient.set(pick(request.body, PATIENT_FIELDS));
      await patient.save();
      response.json(patient);
    } catch (error) {
      sendSaveError(error, response, next);
    }
  });

  // Also removes the patient's sessions
  app.delete('/api/admin/patients/:id', guard, async (request, response, next) => {
    try {
      const patient = await findById(Patient, request.params.id);
      if (!patient) return response.status(404).json({ error: 'Patient not found.' });
      await TherapySession.deleteMany({ patientId: patient._id });
      await patient.deleteOne();
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/admin/sessions', guard, async (_request, response, next) => {
    try {
      response.json(await TherapySession.find().sort({ startAt: 1 }));
    } catch (error) {
      next(error);
    }
  });

  // repeatWeeks > 1 books the same time every week; nothing is saved if any
  // of those weeks clashes with another session
  app.post('/api/admin/sessions', guard, async (request, response, next) => {
    try {
      if (!(await findById(Patient, request.body.patientId))) {
        return response.status(400).json({ error: 'Please choose a patient.' });
      }
      const fields = { ...pick(request.body, SESSION_FIELDS), patientId: request.body.patientId };
      const first = new TherapySession(fields);
      await first.validate();

      const repeat = Math.min(MAX_REPEAT_WEEKS, Math.max(1, Number.parseInt(request.body.repeatWeeks, 10) || 1));
      const slots = Array.from({ length: repeat }, (_item, week) => new Date(first.startAt.getTime() + week * WEEK_MS));

      if (first.status === 'scheduled') {
        const clash = await findClash(slots, first.durationMinutes);
        if (clash) return sendClash(response, clash);
      }
      const created = await TherapySession.insertMany(slots.map((startAt) => ({ ...fields, startAt })));
      response.status(201).json(created);
    } catch (error) {
      sendSaveError(error, response, next);
    }
  });

  app.put('/api/admin/sessions/:id', guard, async (request, response, next) => {
    try {
      const session = await findById(TherapySession, request.params.id);
      if (!session) return response.status(404).json({ error: 'Session not found.' });
      session.set(pick(request.body, SESSION_FIELDS));
      await session.validate();
      const moved = ['startAt', 'durationMinutes', 'status'].some((key) => session.isModified(key));
      if (moved && session.status === 'scheduled') {
        const clash = await findClash([session.startAt], session.durationMinutes, session._id);
        if (clash) return sendClash(response, clash);
      }
      await session.save();
      response.json(session);
    } catch (error) {
      sendSaveError(error, response, next);
    }
  });

  app.delete('/api/admin/sessions/:id', guard, async (request, response, next) => {
    try {
      const session = await findById(TherapySession, request.params.id);
      if (!session) return response.status(404).json({ error: 'Session not found.' });
      await session.deleteOne();
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });
}
