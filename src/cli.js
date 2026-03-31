#!/usr/bin/env node

const inquirer = require('inquirer');
const chalk = require('chalk');
const nlp = require('./nlp');
const store = require('./store');
const scheduler = require('./scheduler');
const notifier = require('./notifier');

const menuOptions = [
  { name: 'Add reminder (natural language)', value: 'add' },
  { name: 'List all reminders', value: 'list' },
  { name: 'List pending reminders', value: 'pending' },
  { name: 'Complete a reminder', value: 'complete' },
  { name: 'Delete a reminder', value: 'delete' },
  { name: 'Test notification', value: 'test' },
  { name: 'Exit', value: 'exit' }
];

async function showMenu() {
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: chalk.cyan('What would you like to do?'),
      choices: menuOptions
    }
  ]);

  return action;
}

async function addReminder() {
  const { input } = await inquirer.prompt([
    {
      type: 'input',
      name: 'input',
      message: chalk.yellow('Enter reminder (e.g., "Remind me to call mom tomorrow at 3pm"):'),
      validate: v => v.length > 0 || 'Please enter a reminder'
    }
  ]);

  const parsed = nlp.parse(input);
  
  console.log(chalk.dim('\n--- Parsed Result ---'));
  console.log(chalk.gray('Text:'), chalk.white(parsed.text));
  console.log(chalk.gray('Time:'), chalk.white(new Date(parsed.remindAt).toLocaleString()));
  console.log(chalk.gray('Priority:'), chalk.white(parsed.priority));
  
  const { confirm } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: chalk.green('Add this reminder?'),
      default: true
    }
  ]);

  if (confirm) {
    const reminder = store.add({
      text: parsed.text,
      remindAt: parsed.remindAt,
      priority: parsed.priority
    });
    scheduler.scheduleReminder(reminder);
    console.log(chalk.green('\n✓ Reminder added successfully!'));
    console.log(chalk.gray('ID:'), reminder.id.slice(0, 8));
  }
}

function listReminders(pendingOnly = false) {
  const reminders = pendingOnly ? store.getPending() : store.getAll();
  
  if (reminders.length === 0) {
    console.log(chalk.yellow('\nNo reminders found.'));
    return;
  }

  console.log(chalk.cyan(`\n${pendingOnly ? 'Pending' : 'All'} Reminders (${reminders.length}):`));
  console.log(chalk.gray('─'.repeat(50)));

  reminders.forEach((r, i) => {
    const status = r.completed ? chalk.green('✓') : chalk.yellow('○');
    const priorityColor = r.priority === 'high' ? chalk.red : 
                          r.priority === 'low' ? chalk.blue : chalk.white;
    
    console.log(`${chalk.dim(i + 1 + '.')} ${status} ${priorityColor(r.text)}`);
    console.log(chalk.dim(`   ${new Date(r.remindAt).toLocaleString()}`));
    if (r.completed) {
      console.log(chalk.green.dim(`   Completed at: ${new Date(r.completedAt).toLocaleString()}`));
    }
    console.log(chalk.dim(`   ID: ${r.id.slice(0, 8)}`));
    console.log();
  });
}

async function completeReminder() {
  const pending = store.getPending();
  
  if (pending.length === 0) {
    console.log(chalk.yellow('\nNo pending reminders to complete.'));
    return;
  }

  listReminders(true);

  const { id } = await inquirer.prompt([
    {
      type: 'input',
      name: 'id',
      message: chalk.yellow('Enter reminder ID to complete (or first 8 chars):')
    }
  ]);

  const reminder = store.getById(id) || store.getById(id.slice(0, 8));
  
  if (!reminder) {
    console.log(chalk.red('\nReminder not found.'));
    return;
  }

  store.complete(reminder.id);
  console.log(chalk.green('\n✓ Reminder completed!'));
}

async function deleteReminder() {
  const reminders = store.getAll();
  
  if (reminders.length === 0) {
    console.log(chalk.yellow('\nNo reminders to delete.'));
    return;
  }

  listReminders();

  const { id } = await inquirer.prompt([
    {
      type: 'input',
      name: 'id',
      message: chalk.red('Enter reminder ID to delete (or first 8 chars):')
    }
  ]);

  const reminder = store.getById(id) || store.getById(id.slice(0, 8));
  
  if (!reminder) {
    console.log(chalk.red('\nReminder not found.'));
    return;
  }

  store.delete(reminder.id);
  console.log(chalk.green('\n✓ Reminder deleted!'));
}

function testNotification() {
  const testReminder = {
    text: 'Test notification - Smart Reminder Bot is working!',
    remindAt: new Date(),
    priority: 'normal',
    id: 'test-' + Date.now()
  };
  notifier.notify(testReminder);
  console.log(chalk.green('\n✓ Test notification sent!'));
}

async function main() {
  console.log(chalk.cyan(`
╔══════════════════════════════════════════════╗
║   Smart Reminder Bot - CLI                  ║
╚══════════════════════════════════════════════╝
  `));

  let running = true;

  while (running) {
    try {
      const action = await showMenu();

      switch (action) {
        case 'add':
          await addReminder();
          break;
        case 'list':
          listReminders(false);
          break;
        case 'pending':
          listReminders(true);
          break;
        case 'complete':
          await completeReminder();
          break;
        case 'delete':
          await deleteReminder();
          break;
        case 'test':
          testNotification();
          break;
        case 'exit':
          running = false;
          console.log(chalk.cyan('\nGoodbye! 👋\n'));
          break;
      }

      if (running) {
        await inquirer.prompt([
          {
            type: 'confirm',
            name: 'continue',
            message: chalk.gray('Return to menu?'),
            default: true
          }
        ]).then(({ continue: cont }) => {
          if (!cont) running = false;
        });
      }
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
    }
  }
}

main();
