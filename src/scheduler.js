const store = require('./store');
const notifier = require('./notifier');

class ReminderScheduler {
  constructor() {
    this.isRunning = false;
    this.checkInterval = null;
    this.scheduledTimers = new Map();
  }

  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    
    this.checkInterval = setInterval(() => {
      this.checkDueReminders();
    }, 5000);

    this.checkDueReminders();
    this.scheduleAllPending();
    console.log('⏰ Reminder scheduler started');
  }

  stop() {
    this.isRunning = false;
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    for (const timer of this.scheduledTimers.values()) {
      clearTimeout(timer);
    }
    this.scheduledTimers.clear();
    console.log('⏰ Reminder scheduler stopped');
  }

  checkDueReminders() {
    const dueReminders = store.getDueReminders();

    for (const reminder of dueReminders) {
      this.triggerReminder(reminder);
    }
  }

  triggerReminder(reminder) {
    notifier.notify(reminder);
    reminder.notified = true;
    store.save();
    this.scheduledTimers.delete(reminder.id);
  }

  scheduleReminder(reminder) {
    if (this.scheduledTimers.has(reminder.id)) {
      clearTimeout(this.scheduledTimers.get(reminder.id));
      this.scheduledTimers.delete(reminder.id);
    }

    const delay = new Date(reminder.remindAt).getTime() - Date.now();
    
    if (delay > 0) {
      const timer = setTimeout(() => {
        this.triggerReminder(reminder);
      }, Math.min(delay, 2147483647));
      this.scheduledTimers.set(reminder.id, timer);
    } else if (delay <= 0 && !reminder.notified && !reminder.completed) {
      this.triggerReminder(reminder);
    }
  }

  scheduleAllPending() {
    const pending = store.getPending();
    for (const reminder of pending) {
      if (!reminder.notified) {
        this.scheduleReminder(reminder);
      }
    }
  }
}

module.exports = new ReminderScheduler();
