# Smart Reminder Bot 🤖

An AI-powered reminder and assistant bot with natural language processing capabilities.

## Features

- **Natural Language Processing** - Set reminders using everyday language
- **Smart Parsing** - Understands dates, times, and priorities
- **Multiple Interfaces** - REST API + Interactive CLI
- **Persistent Storage** - Reminders saved to JSON file
- **System Notifications** - Desktop notifications when reminders are due
- **Priority Levels** - High, Normal, Low priority support

## Installation

```bash
npm install
```

## Usage

### CLI Mode

```bash
npm run cli
```

**Example commands:**
- "Remind me to call mom tomorrow at 3pm"
- "Remind me to buy groceries in 2 hours"
- "Meeting with John next Monday at 2pm with priority high"
- "Take vitamins tomorrow morning"

### API Server

```bash
npm start
```

Server runs at `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/reminders` | List all reminders |
| GET | `/reminders?status=pending` | List pending reminders |
| GET | `/reminders/:id` | Get single reminder |
| POST | `/reminders` | Create reminder |
| POST | `/reminders` (with `natural`) | Create from natural language |
| PATCH | `/reminders/:id/complete` | Mark as complete |
| DELETE | `/reminders/:id` | Delete reminder |
| POST | `/parse` | Parse natural language text |
| POST | `/notify/test` | Send test notification |

### Create Reminder Examples

**Using natural language:**
```bash
curl -X POST http://localhost:3000/reminders \
  -H "Content-Type: application/json" \
  -d '{"natural": "Call mom tomorrow at 3pm"}'
```

**Using explicit fields:**
```bash
curl -X POST http://localhost:3000/reminders \
  -H "Content-Type: application/json" \
  -d '{"text": "Call mom", "remindAt": "2026-04-01T15:00:00", "priority": "high"}'
```

## Natural Language Support

| Pattern | Example |
|---------|---------|
| Relative time | "in 30 minutes", "in 2 hours", "in 3 days" |
| Relative day | "today", "tomorrow", "next week" |
| Specific day | "Monday", "Friday", "next Monday" |
| Time of day | "at 3pm", "tomorrow at noon", "morning" |
| Priority | "with priority high", "urgent", "low priority" |

## Project Structure

```
smart-reminder-bot/
├── src/
│   ├── index.js      # Server entry point
│   ├── cli.js        # CLI entry point
│   ├── server.js     # Express routes
│   ├── nlp.js        # Natural language parser
│   ├── store.js      # Data persistence
│   ├── scheduler.js  # Background scheduler
│   └── notifier.js   # Notification service
├── data/
│   └── reminders.json # Stored reminders
└── package.json
```

## Dependencies

- **express** - Web framework
- **node-cron** - Cron job scheduling
- **uuid** - Unique IDs
- **chalk** - Terminal colors
- **inquirer** - Interactive CLI
- **node-notifier** - System notifications
