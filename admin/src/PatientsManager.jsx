import { useEffect, useMemo, useState } from 'react';

// The practice works on India time. IST has no daylight saving, so a fixed
// offset is safe for turning the typed date and time into a real moment.
const PRACTICE_ZONE = 'Asia/Kolkata';
const PRACTICE_OFFSET = '+05:30';

const TIME_ZONES = [
  ['Asia/Kolkata', 'India'],
  ['Asia/Dubai', 'UAE'],
  ['Asia/Muscat', 'Oman'],
  ['Asia/Riyadh', 'Saudi Arabia'],
  ['Asia/Qatar', 'Qatar'],
  ['Asia/Kuwait', 'Kuwait'],
  ['Asia/Bahrain', 'Bahrain'],
  ['Europe/London', 'UK'],
  ['Europe/Dublin', 'Ireland'],
  ['America/New_York', 'US Eastern'],
  ['America/Chicago', 'US Central'],
  ['America/Denver', 'US Mountain'],
  ['America/Los_Angeles', 'US Pacific'],
  ['America/Toronto', 'Canada Eastern'],
  ['America/Winnipeg', 'Canada Central'],
  ['America/Edmonton', 'Canada Mountain'],
  ['America/Vancouver', 'Canada Pacific'],
  ['America/Halifax', 'Canada Atlantic'],
  ['Australia/Sydney', 'Sydney'],
  ['Australia/Melbourne', 'Melbourne'],
  ['Australia/Brisbane', 'Brisbane'],
  ['Australia/Adelaide', 'Adelaide'],
  ['Australia/Perth', 'Perth'],
  ['Pacific/Auckland', 'New Zealand'],
  ['Asia/Singapore', 'Singapore'],
];

// Only countries with a single time zone; others must be picked by hand
const COUNTRY_ZONES = {
  India: 'Asia/Kolkata',
  'United Arab Emirates': 'Asia/Dubai',
  UAE: 'Asia/Dubai',
  Oman: 'Asia/Muscat',
  'Saudi Arabia': 'Asia/Riyadh',
  Qatar: 'Asia/Qatar',
  Kuwait: 'Asia/Kuwait',
  Bahrain: 'Asia/Bahrain',
  'United Kingdom': 'Europe/London',
  UK: 'Europe/London',
  Ireland: 'Europe/Dublin',
  Singapore: 'Asia/Singapore',
};

const COUNTRIES = [
  'India', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain',
  'United Kingdom', 'Ireland', 'United States', 'Canada', 'Australia',
];

const SESSION_LABELS = {
  scheduled: 'Scheduled',
  completed: 'Completed',
  missed: 'Missed',
  cancelled: 'Cancelled',
};

const SCHEDULE_FILTERS = [
  ['upcoming', 'Upcoming'],
  ['today', 'Today'],
  ['overdue', 'Needs update'],
  ['history', 'History'],
];

const EMPTY_PATIENT = {
  name: '', age: '', gender: '', guardianName: '', phone: '', email: '', country: '',
  timezone: '', concerns: '', goals: '', notes: '', status: 'active', startDate: '', inquiryId: '',
};

const format = (value, options, timeZone = PRACTICE_ZONE) =>
  new Intl.DateTimeFormat('en-IN', { timeZone, ...options }).format(new Date(value));

const formatTime = (value, zone) => format(value, { hour: 'numeric', minute: '2-digit', hour12: true }, zone);
const formatDay = (value, zone) => format(value, { weekday: 'short', day: 'numeric', month: 'short' }, zone);
const formatDate = (value) => (value ? format(value, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

// yyyy-mm-dd and HH:mm in IST, for date and time inputs
const dateKey = (value) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: PRACTICE_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date(value));
const timeKey = (value) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: PRACTICE_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(value));

const fromPracticeTime = (date, time) => new Date(`${date}T${time}:00${PRACTICE_OFFSET}`);

const endOf = (session) => new Date(session.startAt).getTime() + session.durationMinutes * 60000;

function zoneName(zone) {
  const known = TIME_ZONES.find(([id]) => id === zone);
  return known ? known[1] : zone.split('/').pop().replace(/_/g, ' ');
}

// The patient's own clock, or null when it's the same as India time
function localTimeFor(value, zone) {
  if (!zone || zone === PRACTICE_ZONE) return null;
  return `${formatDay(value, zone)}, ${formatTime(value, zone)} (${zoneName(zone)})`;
}

function whatsappNumber(patient) {
  const digits = (patient.phone || '').replace(/\D/g, '');
  // Indian numbers are often saved without the country code
  if (digits.length === 10 && patient.country === 'India') return `91${digits}`;
  return digits;
}

function reminderLink(patient, session) {
  const number = whatsappNumber(patient);
  if (!number) return null;
  const zone = patient.timezone || PRACTICE_ZONE;
  const label = zone === PRACTICE_ZONE ? 'India time' : `${zoneName(zone)} time`;
  const message = [
    `Hello, this is a reminder from Speech Connect about ${patient.name}'s therapy session on ${formatDay(session.startAt, zone)} at ${formatTime(session.startAt, zone)} (${label}).`,
    session.meetingLink ? `Join here: ${session.meetingLink}` : '',
  ].filter(Boolean).join('\n');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function SessionRow({ session, patient, showName, onStatus, onEdit, onDelete, onOpenPatient }) {
  const local = patient ? localTimeFor(session.startAt, patient.timezone) : null;
  const upcoming = session.status === 'scheduled' && endOf(session) > Date.now();
  const reminder = patient && upcoming ? reminderLink(patient, session) : null;

  return (
    <div className="min-card session-row">
      <div className="session-time">
        <strong>{formatTime(session.startAt)}</strong>
        <span>{showName ? `${session.durationMinutes} min` : formatDay(session.startAt)}</span>
      </div>

      <div className="session-main">
        <div className="session-title">
          {showName ? (
            <button type="button" className="link-btn" onClick={() => onOpenPatient(session.patientId)}>
              {patient?.name || 'Unknown patient'}
            </button>
          ) : (
            <span>{formatDate(session.startAt)} · {session.durationMinutes} min</span>
          )}
          <span className={`session-pill ${session.status}`}>{SESSION_LABELS[session.status]}</span>
        </div>
        {local && <span className="field-hint">Patient's time: {local}</span>}
        {session.notes && <p className="session-notes">{session.notes}</p>}
      </div>

      <div className="session-actions">
        {session.meetingLink && (
          <a className="min-btn sm ghost" href={session.meetingLink} target="_blank" rel="noopener noreferrer">
            Join
          </a>
        )}
        {reminder && (
          <a className="min-btn sm whatsapp-btn" href={reminder} target="_blank" rel="noopener noreferrer">
            Remind
          </a>
        )}
        {session.status === 'scheduled' ? (
          <>
            <button type="button" className="min-btn sm primary" onClick={() => onStatus(session, 'completed')}>
              Completed
            </button>
            <button type="button" className="min-btn sm secondary" onClick={() => onStatus(session, 'missed')}>
              Missed
            </button>
            <button type="button" className="min-btn sm ghost" onClick={() => onStatus(session, 'cancelled')}>
              Cancel
            </button>
          </>
        ) : (
          <button type="button" className="min-btn sm ghost" onClick={() => onStatus(session, 'scheduled')}>
            Undo
          </button>
        )}
        <button type="button" className="min-btn sm secondary" onClick={() => onEdit(session)}>
          Edit
        </button>
        <button type="button" className="min-btn sm ghost danger-text" onClick={() => onDelete(session)}>
          Delete
        </button>
      </div>
    </div>
  );
}

export default function PatientsManager({ apiUrl, token, showToast, onSessionExpired, prefill, onPrefillHandled }) {
  const [patients, setPatients] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState('schedule');
  const [filter, setFilter] = useState('upcoming');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [patientForm, setPatientForm] = useState(null);
  const [sessionForm, setSessionForm] = useState(null);
  const [saving, setSaving] = useState(false);

  async function api(path, options = {}) {
    const response = await fetch(`${apiUrl}/admin/${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    if (response.status === 401 || response.status === 403) {
      onSessionExpired();
      throw new Error('Your session expired. Please sign in again.');
    }
    if (response.status === 204) return null;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'The request failed. Is the server up to date?');
    return data;
  }

  async function loadAll(manual = false) {
    setLoading(true);
    try {
      const [patientList, sessionList] = await Promise.all([api('patients'), api('sessions')]);
      setPatients(patientList);
      setSessions(sessionList);
      setLoadError('');
      if (manual) showToast('Schedule refreshed.', 'success');
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  // "Add as patient" on an inquiry: open that record, or a pre-filled form
  useEffect(() => {
    if (!prefill || loading || loadError) return;
    const existing = patients.find((patient) => patient.inquiryId && patient.inquiryId === prefill.inquiryId);
    setView('patients');
    setSessionForm(null);
    if (existing) {
      setPatientForm(null);
      setSelectedId(existing.id);
      showToast('This inquiry is already a patient.', 'info');
    } else {
      setPatientForm({ ...EMPTY_PATIENT, ...prefill, timezone: COUNTRY_ZONES[prefill.country] || '' });
    }
    onPrefillHandled();
  }, [prefill, loading, loadError]);

  const patientById = useMemo(
    () => Object.fromEntries(patients.map((patient) => [patient.id, patient])),
    [patients],
  );

  const now = Date.now();
  const today = dateKey(now);
  const groups = {
    upcoming: sessions.filter((s) => s.status === 'scheduled' && endOf(s) > now),
    today: sessions.filter((s) => s.status !== 'cancelled' && dateKey(s.startAt) === today),
    // Time has passed but nobody has recorded what happened
    overdue: sessions.filter((s) => s.status === 'scheduled' && endOf(s) <= now),
    history: sessions.filter((s) => s.status !== 'scheduled').slice().reverse(),
  };
  const weekAhead = groups.upcoming.filter((s) => new Date(s.startAt).getTime() < now + 7 * 86400000);

  function statsFor(patientId) {
    const own = sessions.filter((s) => s.patientId === patientId);
    const count = (status) => own.filter((s) => s.status === status).length;
    return {
      all: own,
      completed: count('completed'),
      missed: count('missed'),
      cancelled: count('cancelled'),
      next: own.find((s) => s.status === 'scheduled' && endOf(s) > now),
      last: own.filter((s) => s.status === 'completed').pop(),
    };
  }

  function openPatient(id) {
    setView('patients');
    setSelectedId(id);
    setPatientForm(null);
    setSessionForm(null);
  }

  function newSession(patientId = '') {
    const previous = sessions.filter((s) => s.patientId === patientId).pop();
    setPatientForm(null);
    setSessionForm({
      patientId,
      date: today,
      time: '17:00',
      durationMinutes: previous?.durationMinutes || 45,
      repeatWeeks: 1,
      meetingLink: previous?.meetingLink || '',
      notes: '',
    });
  }

  function editSession(session) {
    setPatientForm(null);
    setSessionForm({
      id: session.id,
      patientId: session.patientId,
      date: dateKey(session.startAt),
      time: timeKey(session.startAt),
      durationMinutes: session.durationMinutes,
      meetingLink: session.meetingLink || '',
      notes: session.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function editPatient(patient) {
    setSessionForm(null);
    setPatientForm({
      ...EMPTY_PATIENT,
      ...patient,
      startDate: patient.startDate ? patient.startDate.slice(0, 10) : '',
    });
  }

  const setPatientField = (field, value) => setPatientForm((form) => ({ ...form, [field]: value }));
  const setSessionField = (field, value) => setSessionForm((form) => ({ ...form, [field]: value }));

  function changeCountry(country) {
    setPatientForm((form) => {
      // Follow the country unless a time zone was chosen by hand
      const wasAutomatic = !form.timezone || form.timezone === COUNTRY_ZONES[form.country];
      return { ...form, country, timezone: wasAutomatic ? COUNTRY_ZONES[country] || '' : form.timezone };
    });
  }

  async function savePatient(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = await api(patientForm.id ? `patients/${patientForm.id}` : 'patients', {
        method: patientForm.id ? 'PUT' : 'POST',
        body: JSON.stringify(patientForm),
      });
      showToast('Patient saved.', 'success');
      await loadAll();
      openPatient(saved.id);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function saveSession(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const { id, date, time, ...rest } = sessionForm;
      const result = await api(id ? `sessions/${id}` : 'sessions', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify({ ...rest, startAt: fromPracticeTime(date, time).toISOString() }),
      });
      showToast(
        id ? 'Session updated.' : `${result.length} session${result.length > 1 ? 's' : ''} scheduled.`,
        'success',
      );
      setSessionForm(null);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(session, status) {
    try {
      await api(`sessions/${session.id}`, { method: 'PUT', body: JSON.stringify({ status }) });
      showToast(`Session marked ${SESSION_LABELS[status].toLowerCase()}.`, 'success');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteSession(session) {
    const name = patientById[session.patientId]?.name || 'this patient';
    if (!window.confirm(`Delete ${name}'s session on ${formatDate(session.startAt)} permanently?`)) return;
    try {
      await api(`sessions/${session.id}`, { method: 'DELETE' });
      showToast('Session deleted.', 'success');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deletePatient(patient) {
    const total = statsFor(patient.id).all.length;
    if (!window.confirm(`Delete ${patient.name} and ${total} session record(s) permanently? This cannot be undone.`)) return;
    try {
      await api(`patients/${patient.id}`, { method: 'DELETE' });
      showToast('Patient deleted.', 'success');
      setSelectedId(null);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function renderPatientForm() {
    const input = (field, label, props = {}) => (
      <div className="input-group">
        <label htmlFor={`patient-${field}`}>{label}</label>
        <input
          id={`patient-${field}`}
          type="text"
          value={patientForm[field]}
          onChange={(e) => setPatientField(field, e.target.value)}
          {...props}
        />
      </div>
    );
    const area = (field, label, placeholder) => (
      <div className="input-group">
        <label htmlFor={`patient-${field}`}>{label}</label>
        <textarea
          id={`patient-${field}`}
          rows="3"
          value={patientForm[field]}
          onChange={(e) => setPatientField(field, e.target.value)}
          placeholder={placeholder}
        />
      </div>
    );

    return (
      <form className="min-card schedule-form" onSubmit={savePatient}>
        <div className="card-title">{patientForm.id ? 'Edit patient' : 'New patient'}</div>
        <div className="grid-two-col">
          <div>
            {input('name', 'Patient name *', { required: true })}
            <div className="grid-row-two">
              {input('age', 'Age', { inputMode: 'numeric' })}
              <div className="input-group">
                <label htmlFor="patient-gender">Gender</label>
                <select id="patient-gender" value={patientForm.gender} onChange={(e) => setPatientField('gender', e.target.value)}>
                  <option value="">Not set</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
            {input('guardianName', 'Parent / guardian name')}
            {input('phone', 'Mobile / WhatsApp', { type: 'tel', placeholder: 'With country code, e.g. +971 50 000 0000' })}
            {input('email', 'Email', { type: 'email' })}
          </div>
          <div>
            <div className="input-group">
              <label htmlFor="patient-country">Country</label>
              <input
                id="patient-country"
                type="text"
                list="patient-countries"
                value={patientForm.country}
                onChange={(e) => changeCountry(e.target.value)}
              />
              <datalist id="patient-countries">
                {COUNTRIES.map((name) => <option key={name} value={name} />)}
              </datalist>
            </div>
            <div className="input-group">
              <label htmlFor="patient-timezone">Patient's time zone *</label>
              <select
                id="patient-timezone"
                required
                value={patientForm.timezone}
                onChange={(e) => setPatientField('timezone', e.target.value)}
              >
                <option value="">Choose a time zone</option>
                {TIME_ZONES.map(([id, label]) => <option key={id} value={id}>{label} ({id})</option>)}
                {patientForm.timezone && !TIME_ZONES.some(([id]) => id === patientForm.timezone) && (
                  <option value={patientForm.timezone}>{patientForm.timezone}</option>
                )}
              </select>
            </div>
            <div className="grid-row-two">
              <div className="input-group">
                <label htmlFor="patient-status">Therapy status</label>
                <select id="patient-status" value={patientForm.status} onChange={(e) => setPatientField('status', e.target.value)}>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              {input('startDate', 'Therapy start date', { type: 'date' })}
            </div>
            {area('concerns', 'Concerns / diagnosis', 'e.g. Language delay, uses about 10 words')}
          </div>
        </div>
        <div className="grid-two-col">
          {area('goals', 'Therapy goals', 'e.g. Join two words to make requests')}
          {area('notes', 'Private notes', 'Progress, home practice, fees or anything else to remember')}
        </div>
        <div className="blog-admin-actions">
          <button type="submit" className="min-btn primary sm" disabled={saving}>
            {saving ? 'Saving...' : 'Save patient'}
          </button>
          <button type="button" className="min-btn ghost sm" onClick={() => setPatientForm(null)}>
            Close
          </button>
        </div>
      </form>
    );
  }

  function renderSessionForm() {
    const patient = patientById[sessionForm.patientId];
    const start = sessionForm.date && sessionForm.time ? fromPracticeTime(sessionForm.date, sessionForm.time) : null;
    const local = start && patient ? localTimeFor(start, patient.timezone) : null;

    return (
      <form className="min-card schedule-form" onSubmit={saveSession}>
        <div className="card-title">{sessionForm.id ? 'Edit or reschedule session' : 'Schedule a session'}</div>
        <div className="grid-two-col">
          <div>
            <div className="input-group">
              <label htmlFor="session-patient">Patient *</label>
              <select
                id="session-patient"
                required
                disabled={Boolean(sessionForm.id)}
                value={sessionForm.patientId}
                onChange={(e) => setSessionField('patientId', e.target.value)}
              >
                <option value="">Choose a patient</option>
                {patients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </div>
            <div className="grid-row-two">
              <div className="input-group">
                <label htmlFor="session-date">Date (IST) *</label>
                <input id="session-date" type="date" required value={sessionForm.date} onChange={(e) => setSessionField('date', e.target.value)} />
              </div>
              <div className="input-group">
                <label htmlFor="session-time">Start time (IST) *</label>
                <input id="session-time" type="time" required value={sessionForm.time} onChange={(e) => setSessionField('time', e.target.value)} />
              </div>
            </div>
            {local && <p className="local-time-preview">For the patient this is {local}</p>}
            <div className="grid-row-two">
              <div className="input-group">
                <label htmlFor="session-duration">Length (minutes)</label>
                <input
                  id="session-duration"
                  type="number"
                  min="10"
                  max="240"
                  step="5"
                  required
                  value={sessionForm.durationMinutes}
                  onChange={(e) => setSessionField('durationMinutes', e.target.value)}
                />
              </div>
              {!sessionForm.id && (
                <div className="input-group">
                  <label htmlFor="session-repeat">Weekly for (weeks)</label>
                  <input
                    id="session-repeat"
                    type="number"
                    min="1"
                    max="26"
                    value={sessionForm.repeatWeeks}
                    onChange={(e) => setSessionField('repeatWeeks', e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
          <div>
            <div className="input-group">
              <label htmlFor="session-link">Video meeting link</label>
              <input
                id="session-link"
                type="url"
                value={sessionForm.meetingLink}
                onChange={(e) => setSessionField('meetingLink', e.target.value)}
                placeholder="https://meet.google.com/..."
              />
            </div>
            <div className="input-group">
              <label htmlFor="session-notes">Session notes</label>
              <textarea
                id="session-notes"
                rows="5"
                value={sessionForm.notes}
                onChange={(e) => setSessionField('notes', e.target.value)}
                placeholder="Plan for the session, or what was worked on"
              />
            </div>
          </div>
        </div>
        <div className="blog-admin-actions">
          <button type="submit" className="min-btn primary sm" disabled={saving}>
            {saving ? 'Saving...' : sessionForm.id ? 'Save changes' : 'Schedule'}
          </button>
          <button type="button" className="min-btn ghost sm" onClick={() => setSessionForm(null)}>
            Close
          </button>
        </div>
      </form>
    );
  }

  const rowActions = {
    onStatus: changeStatus,
    onEdit: editSession,
    onDelete: deleteSession,
    onOpenPatient: openPatient,
  };

  function renderSchedule() {
    const list = groups[filter];
    const days = [];
    for (const session of list) {
      const key = dateKey(session.startAt);
      if (days.at(-1)?.key !== key) days.push({ key, items: [] });
      days.at(-1).items.push(session);
    }
    const emptyText = {
      upcoming: 'No upcoming sessions. Use "Schedule session" to book one.',
      today: 'No sessions today.',
      overdue: 'All past sessions have been updated.',
      history: 'Completed, missed and cancelled sessions will appear here.',
    }[filter];

    return (
      <>
        <div className="inquiry-controls-bar">
          <div className="filter-pill-group">
            {SCHEDULE_FILTERS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`pill-tab ${filter === id ? 'active' : ''}`}
                onClick={() => setFilter(id)}
              >
                {label} ({groups[id].length})
              </button>
            ))}
          </div>
          <span className="field-hint">Times are in India time (IST)</span>
        </div>

        {!days.length ? (
          <div className="min-card"><p>{emptyText}</p></div>
        ) : (
          days.map((day) => (
            <section className="schedule-day" key={day.key}>
              <h3>
                {day.key === today ? 'Today · ' : ''}
                {format(`${day.key}T12:00:00${PRACTICE_OFFSET}`, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </h3>
              {day.items.map((session) => (
                <SessionRow key={session.id} session={session} patient={patientById[session.patientId]} showName {...rowActions} />
              ))}
            </section>
          ))
        )}
      </>
    );
  }

  function renderPatientDetail(patient) {
    const stats = statsFor(patient.id);
    const details = [
      ['Age / Gender', [patient.age && `${patient.age} yrs`, patient.gender].filter(Boolean).join(' • ')],
      ['Parent / guardian', patient.guardianName],
      ['Mobile / WhatsApp', patient.phone],
      ['Email', patient.email],
      ['Country', patient.country],
      ['Time zone', patient.timezone && `${zoneName(patient.timezone)} · now ${formatTime(now, patient.timezone)}`],
      ['Therapy started', patient.startDate && formatDate(patient.startDate)],
      ['Last completed session', stats.last && formatDate(stats.last.startAt)],
      ['Next session', stats.next && `${formatDay(stats.next.startAt)}, ${formatTime(stats.next.startAt)} IST`],
    ];
    const longText = [
      ['Concerns / diagnosis', patient.concerns],
      ['Therapy goals', patient.goals],
      ['Private notes', patient.notes],
    ].filter(([, value]) => value);
    const number = whatsappNumber(patient);

    return (
      <>
        <button type="button" className="min-btn ghost sm" onClick={() => setSelectedId(null)}>
          ← All patients
        </button>
        <div className="min-card patient-detail">
          <div className="patient-detail-head">
            <div className="session-title">
              <h3>{patient.name}</h3>
              <span className={`session-pill ${patient.status}`}>{patient.status}</span>
            </div>
            <div className="blog-admin-actions">
              <button type="button" className="min-btn primary sm" onClick={() => newSession(patient.id)}>
                Schedule session
              </button>
              <button type="button" className="min-btn secondary sm" onClick={() => editPatient(patient)}>
                Edit details
              </button>
              {number && (
                <a className="min-btn sm whatsapp-btn" href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              )}
              <button type="button" className="min-btn ghost sm danger-text" onClick={() => deletePatient(patient)}>
                Delete patient
              </button>
            </div>
          </div>

          <div className="patient-counts">
            <span><strong>{stats.completed}</strong> completed</span>
            <span><strong>{stats.missed}</strong> missed</span>
            <span><strong>{stats.cancelled}</strong> cancelled</span>
            <span><strong>{stats.all.filter((s) => s.status === 'scheduled').length}</strong> scheduled</span>
          </div>

          <div className="patient-detail-grid">
            {details.map(([label, value]) => (
              <div className="meta-col" key={label}>
                <span className="field-lbl">{label}</span>
                <span className="field-val">{value || '—'}</span>
              </div>
            ))}
          </div>
          {longText.map(([label, value]) => (
            <div className="meta-col patient-long-text" key={label}>
              <span className="field-lbl">{label}</span>
              <p className="concerns-text">{value}</p>
            </div>
          ))}
        </div>

        <section className="schedule-day">
          <h3>Session history</h3>
          {!stats.all.length ? (
            <div className="min-card"><p>No sessions yet.</p></div>
          ) : (
            stats.all.slice().reverse().map((session) => (
              <SessionRow key={session.id} session={session} patient={patient} {...rowActions} />
            ))
          )}
        </section>
      </>
    );
  }

  function renderPatients() {
    const selected = patientById[selectedId];
    if (selected) return renderPatientDetail(selected);

    const query = search.trim().toLowerCase();
    const list = patients.filter((patient) =>
      !query || [patient.name, patient.guardianName, patient.phone, patient.country, patient.concerns]
        .some((value) => (value || '').toLowerCase().includes(query)));

    return (
      <>
        <div className="inquiry-controls-bar">
          <div className="search-box">
            <input
              type="search"
              aria-label="Search patients"
              placeholder="Search by name, phone, country or concern..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {!list.length ? (
          <div className="min-card">
            <p>
              {patients.length
                ? 'No patients match your search.'
                : 'No patients yet. Use "New patient", or "Add as patient" on an inquiry.'}
            </p>
          </div>
        ) : (
          <div className="patient-table-wrap">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Completed</th>
                  <th>Next session (IST)</th>
                  <th><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {list.map((patient) => {
                  const stats = statsFor(patient.id);
                  return (
                    <tr key={patient.id}>
                      <td data-label="Patient">
                        <button type="button" className="link-btn" onClick={() => openPatient(patient.id)}>
                          {patient.name}
                        </button>
                        <span className="field-hint">
                          {[patient.age && `${patient.age} yrs`, patient.gender].filter(Boolean).join(' • ')}
                        </span>
                      </td>
                      <td data-label="Contact">
                        <span>{patient.phone || '—'}</span>
                        <span className="field-hint">{patient.country}</span>
                      </td>
                      <td data-label="Status"><span className={`session-pill ${patient.status}`}>{patient.status}</span></td>
                      <td data-label="Completed">{stats.completed}</td>
                      <td data-label="Next session">
                        {stats.next ? `${formatDay(stats.next.startAt)}, ${formatTime(stats.next.startAt)}` : '—'}
                      </td>
                      <td>
                        <button type="button" className="min-btn sm secondary" onClick={() => openPatient(patient.id)}>
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="tab-pane">
      <div className="pane-header">
        <div>
          <h2>Patients &amp; Sessions</h2>
          <p>Patient records, session times and attendance. Only signed-in admins can see this.</p>
        </div>
        <div className="blog-admin-actions">
          <button type="button" className="min-btn ghost sm" onClick={() => loadAll(true)} disabled={loading}>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
          <button
            type="button"
            className="min-btn secondary sm"
            onClick={() => {
              setSessionForm(null);
              setPatientForm({ ...EMPTY_PATIENT });
            }}
            disabled={Boolean(loadError)}
          >
            + New patient
          </button>
          <button
            type="button"
            className="min-btn primary sm"
            onClick={() => newSession(view === 'patients' && selectedId ? selectedId : '')}
            disabled={!patients.length || Boolean(loadError)}
          >
            + Schedule session
          </button>
        </div>
      </div>

      {loadError ? (
        <div className="min-card" role="alert">
          <p>Could not load patient records: {loadError}</p>
          <button type="button" className="min-btn secondary sm mt-md" onClick={() => loadAll()}>
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="stats-kpi-grid patients-kpis">
            <div className="kpi-card">
              <span className="kpi-title">Active patients</span>
              <span className="kpi-value">{patients.filter((p) => p.status === 'active').length}</span>
            </div>
            <div className="kpi-card highlight-emerald">
              <span className="kpi-title">Sessions today</span>
              <span className="kpi-value">{groups.today.length}</span>
            </div>
            <div className="kpi-card">
              <span className="kpi-title">Next 7 days</span>
              <span className="kpi-value">{weekAhead.length}</span>
            </div>
            <div className={`kpi-card ${groups.overdue.length ? 'highlight-amber' : ''}`}>
              <span className="kpi-title">Needs update</span>
              <span className="kpi-value">{groups.overdue.length}</span>
            </div>
          </div>

          {patientForm && renderPatientForm()}
          {sessionForm && renderSessionForm()}

          <div className="section-tabs-bar">
            <button type="button" className={`tab-btn ${view === 'schedule' ? 'active' : ''}`} onClick={() => setView('schedule')}>
              Schedule
            </button>
            <button
              type="button"
              className={`tab-btn ${view === 'patients' ? 'active' : ''}`}
              onClick={() => {
                setView('patients');
                setSelectedId(null);
              }}
            >
              Patients ({patients.length})
            </button>
          </div>

          {loading && !patients.length ? (
            <p className="field-hint">Loading...</p>
          ) : view === 'schedule' ? renderSchedule() : renderPatients()}
        </>
      )}
    </div>
  );
}
