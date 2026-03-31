const chalk = require('chalk');
const notifier = require('node-notifier');

class NotificationService {
  constructor() {
    this.enabled = true;
  }

  notify(reminder) {
    const message = this.formatMessage(reminder);
    this.logToConsole(message);

    if (this.enabled) {
      this.sendSystemNotification(reminder);
    }

    return message;
  }

  formatMessage(reminder) {
    const time = new Date(reminder.remindAt).toLocaleString();
    const priorityIcon = this.getPriorityIcon(reminder.priority);
    
    return `
${chalk.bold.cyan('🔔 REMINDER')}
${priorityIcon} ${chalk.yellow(reminder.text)}
${chalk.gray('└─ Scheduled for:')} ${chalk.white(time)}
${chalk.gray('└─ ID:')} ${chalk.dim(reminder.id.slice(0, 8))}
    `.trim();
  }

  getPriorityIcon(priority) {
    switch (priority) {
      case 'high': return chalk.red('🔴');
      case 'low': return chalk.blue('🔵');
      default: return chalk.green('🟢');
    }
  }

  sendSystemNotification(reminder) {
    try {
      notifier.notify({
        title: '🔔 Smart Reminder',
        message: reminder.text,
        sound: true,
        wait: false
      });
    } catch (error) {
      // Fallback to console if system notifications fail
    }
  }

  logToConsole(message) {
    console.log('\n' + chalk.bgBlack(message) + '\n');
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }
}

module.exports = new NotificationService();
