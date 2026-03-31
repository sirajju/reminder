const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

class ReminderStore {
  constructor() {
    this.filePath = path.join(__dirname, '../data/reminders.json');
    this.reminders = [];
    this.ensureDataDir();
    this.load();
  }

  ensureDataDir() {
    const dataDir = path.dirname(this.filePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = fs.readFileSync(this.filePath, 'utf8');
        this.reminders = JSON.parse(data);
      }
    } catch (error) {
      this.reminders = [];
    }
  }

  save() {
    fs.writeFileSync(this.filePath, JSON.stringify(this.reminders, null, 2));
  }

  add(reminder) {
    const newReminder = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      completed: false,
      ...reminder
    };
    this.reminders.push(newReminder);
    this.save();
    return newReminder;
  }

  getAll() {
    return this.reminders.sort((a, b) => new Date(a.remindAt) - new Date(b.remindAt));
  }

  getPending() {
    return this.reminders
      .filter(r => !r.completed && new Date(r.remindAt) > new Date())
      .sort((a, b) => new Date(a.remindAt) - new Date(b.remindAt));
  }

  getById(id) {
    return this.reminders.find(r => r.id === id);
  }

  complete(id) {
    const reminder = this.getById(id);
    if (reminder) {
      reminder.completed = true;
      reminder.completedAt = new Date().toISOString();
      this.save();
    }
    return reminder;
  }

  delete(id) {
    const index = this.reminders.findIndex(r => r.id === id);
    if (index !== -1) {
      this.reminders.splice(index, 1);
      this.save();
      return true;
    }
    return false;
  }

  getDueReminders() {
    const now = new Date();
    return this.reminders.filter(r => {
      if (r.completed || r.notified) return false;
      const remindAt = new Date(r.remindAt);
      return remindAt <= now;
    });
  }
}

module.exports = new ReminderStore();
