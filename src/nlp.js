class NLPParser {
  constructor() {
    this.timePatterns = {
      minutes: /(\d+)\s*(minutes?|mins?)/i,
      hours: /(\d+)\s*(hours?|hrs?)/i,
      days: /(\d+)\s*(days?)/i,
      weeks: /(\d+)\s*(weeks?)/i,
      specific: {
        today: /today/i,
        tomorrow: /tomorrow/i,
        nextWeek: /next\s*week/i,
        monday: /monday/i,
        tuesday: /tuesday/i,
        wednesday: /wednesday/i,
        thursday: /thursday/i,
        friday: /friday/i,
        saturday: /saturday/i,
        sunday: /sunday/i
      }
    };

    this.timeContext = {
      morning: { hour: 9, minute: 0 },
      afternoon: { hour: 14, minute: 0 },
      evening: { hour: 18, minute: 0 },
      noon: { hour: 12, minute: 0 },
      midnight: { hour: 0, minute: 0 }
    };
  }

  parse(input) {
    const text = input.toLowerCase().trim();
    let reminder = {
      original: input,
      text: '',
      remindAt: null,
      priority: 'normal'
    };

    reminder.text = this.extractText(text);
    reminder.remindAt = this.extractDateTime(text);
    reminder.priority = this.extractPriority(text);

    return reminder;
  }

  extractText(text) {
    let cleaned = text
      .replace(/remind\s*me\s*(to)?/gi, '')
      .replace(/in\s*\d+\s*(minutes?|hours?|days?|weeks?)/gi, '')
      .replace(/at\s*\d{1,2}([.:]\d{2})?\s*(am|pm)?/gi, '')
      .replace(/tomorrow|next\s*week|monday|tuesday|wednesday|thursday|friday|saturday|sunday/gi, '')
      .replace(/every\s*(day|week|month)/gi, '')
      .replace(/with\s*priority\s*(high|low|normal)/gi, '')
      .trim();

    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  extractDateTime(text) {
    const now = new Date();

    if (this.timePatterns.minutes.test(text)) {
      const match = text.match(this.timePatterns.minutes);
      return new Date(now.getTime() + parseInt(match[1]) * 60 * 1000);
    }

    if (this.timePatterns.hours.test(text)) {
      const match = text.match(this.timePatterns.hours);
      return new Date(now.getTime() + parseInt(match[1]) * 60 * 60 * 1000);
    }

    if (this.timePatterns.days.test(text)) {
      const match = text.match(this.timePatterns.days);
      const future = new Date(now);
      future.setDate(future.getDate() + parseInt(match[1]));
      return this.applyDefaultTime(future, text);
    }

    if (this.timePatterns.weeks.test(text)) {
      const match = text.match(this.timePatterns.weeks);
      const future = new Date(now);
      future.setDate(future.getDate() + parseInt(match[1]) * 7);
      return this.applyDefaultTime(future, text);
    }

    if (this.timePatterns.specific.today.test(text)) {
      return this.applyDefaultTime(now, text);
    }

    if (this.timePatterns.specific.tomorrow.test(text)) {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return this.applyDefaultTime(tomorrow, text);
    }

    if (this.timePatterns.specific.nextWeek.test(text)) {
      const nextWeek = new Date(now);
      nextWeek.setDate(nextWeek.getDate() + 7);
      return this.applyDefaultTime(nextWeek, text);
    }

    const dayMatch = this.extractDayOfWeek(text);
    if (dayMatch) {
      return dayMatch;
    }

    const timeMatch = text.match(/at\s*(\d{1,2})([.:](\d{2}))?\s*(am|pm)?/i);
    if (timeMatch) {
      const target = new Date(now);
      let hour = parseInt(timeMatch[1]);
      const minute = timeMatch[3] ? parseInt(timeMatch[3]) : 0;
      const meridiem = timeMatch[4]?.toLowerCase();

      if (meridiem === 'pm' && hour < 12) hour += 12;
      if (meridiem === 'am' && hour === 12) hour = 0;

      target.setHours(hour, minute, 0, 0);

      if (target <= now) {
        target.setDate(target.getDate() + 1);
      }
      return target;
    }

    const future = new Date(now);
    future.setMinutes(future.getMinutes() + 30);
    return future;
  }

  extractDayOfWeek(text) {
    const days = {
      sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
      thursday: 4, friday: 5, saturday: 6
    };

    for (const [day, value] of Object.entries(days)) {
      if (text.includes(day)) {
        const now = new Date();
        const currentDay = now.getDay();
        let daysToAdd = value - currentDay;

        if (daysToAdd <= 0) daysToAdd += 7;

        const target = new Date(now);
        target.setDate(target.getDate() + daysToAdd);
        return this.applyDefaultTime(target, text);
      }
    }
    return null;
  }

  applyDefaultTime(date, text) {
    const lowerText = text.toLowerCase();

    for (const [context, time] of Object.entries(this.timeContext)) {
      if (lowerText.includes(context)) {
        date.setHours(time.hour, time.minute, 0, 0);
        return date;
      }
    }

    const timeMatch = lowerText.match(/(\d{1,2})([.:](\d{2}))?\s*(am|pm)?/);
    if (timeMatch && !lowerText.includes('in ')) {
      let hour = parseInt(timeMatch[1]);
      const minute = timeMatch[3] ? parseInt(timeMatch[3]) : 0;
      const meridiem = timeMatch[4];

      if (meridiem === 'pm' && hour < 12) hour += 12;
      if (meridiem === 'am' && hour === 12) hour = 0;

      date.setHours(hour, minute, 0, 0);
      return date;
    }

    date.setHours(9, 0, 0, 0);
    if (date <= new Date()) {
      date.setDate(date.getDate() + 1);
    }
    return date;
  }

  extractPriority(text) {
    if (/urgent|asap|important|high\s*priority/i.test(text)) return 'high';
    if (/low\s*priority|whenever|eventually|someday/i.test(text)) return 'low';
    return 'normal';
  }
}

module.exports = new NLPParser();
