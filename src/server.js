const express = require('express');
const nlp = require('./nlp');
const store = require('./store');
const scheduler = require('./scheduler');
const notifier = require('./notifier');

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/reminders', (req, res) => {
  const { status } = req.query;
  let reminders;

  switch (status) {
    case 'pending':
      reminders = store.getPending();
      break;
    case 'completed':
      reminders = store.reminders.filter(r => r.completed);
      break;
    default:
      reminders = store.getAll();
  }

  res.json({ reminders, count: reminders.length });
});

app.get('/reminders/:id', (req, res) => {
  const reminder = store.getById(req.params.id);
  if (!reminder) {
    return res.status(404).json({ error: 'Reminder not found' });
  }
  res.json(reminder);
});

app.post('/reminders', (req, res) => {
  const { text, remindAt, priority, natural } = req.body;

  if (natural) {
    const parsed = nlp.parse(natural);
    const reminder = store.add({
      text: parsed.text || text,
      remindAt: parsed.remindAt,
      priority: parsed.priority || priority || 'normal'
    });
    scheduler.scheduleReminder(reminder);
    return res.status(201).json({ 
      reminder,
      parsed: { priority: parsed.priority, original: parsed.original }
    });
  }

  if (!text || !remindAt) {
    return res.status(400).json({ error: 'Missing text or remindAt' });
  }

  const reminder = store.add({ text, remindAt, priority: priority || 'normal' });
  scheduler.scheduleReminder(reminder);
  res.status(201).json(reminder);
});

app.patch('/reminders/:id/complete', (req, res) => {
  const reminder = store.complete(req.params.id);
  if (!reminder) {
    return res.status(404).json({ error: 'Reminder not found' });
  }
  res.json(reminder);
});

app.delete('/reminders/:id', (req, res) => {
  const deleted = store.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Reminder not found' });
  }
  res.json({ success: true });
});

app.post('/parse', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Missing text' });
  }
  res.json(nlp.parse(text));
});

app.post('/notify/test', (req, res) => {
  const testReminder = {
    text: 'This is a test notification!',
    remindAt: new Date(),
    priority: 'normal',
    id: 'test-' + Date.now()
  };
  notifier.notify(testReminder);
  res.json({ success: true });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
