// My study plan, today's goal and streak rewards (part 11): the plan set-up
// screen, the plan's status on My learning and the course map, the calendar
// file, the goal-met celebration and streak freezes.
export default {
  'plan.k': 'Study plan',

  // where the plan stands (worked out in the database)
  'plan.status.onTrack': 'On track',
  'plan.status.onTrackNote': 'You are keeping to your plan. Nice and steady.',
  'plan.status.ahead': 'Ahead',
  'plan.status.aheadNote_one': 'One step ahead of your plan. Great work.',
  'plan.status.aheadNote_other': '{count} steps ahead of your plan. Great work.',
  'plan.status.behind_one': '1 step behind',
  'plan.status.behind_other': '{count} steps behind',
  'plan.status.behindNote': 'No problem: every session brings you closer. You can also restart your plan from today.',
  'plan.status.finished': 'Plan complete',
  'plan.status.finishedNote': 'Every step of this course is done.',

  // days of the week, 0 = Sunday
  'plan.dayShort.0': 'Sun',
  'plan.dayShort.1': 'Mon',
  'plan.dayShort.2': 'Tue',
  'plan.dayShort.3': 'Wed',
  'plan.dayShort.4': 'Thu',
  'plan.dayShort.5': 'Fri',
  'plan.dayShort.6': 'Sat',
  'plan.daySep': ', ',

  'plan.summary_one': '{days} · {count} step a session',
  'plan.summary_other': '{days} · {count} steps a session',
  'plan.finish': 'Finish by {date}',

  // Today's goal on My learning
  'plan.today.goal_one': "Today's goal: {count} step.",
  'plan.today.goal_other': "Today's goal: {count} steps.",
  'plan.today.progress': '{done} of {goal} done',
  'plan.today.met': "Today's goal is done. Well done.",
  'plan.today.rest': 'Today is a rest day in your plan. Next study day: {day}.',
  'plan.today.restDone': 'A rest day, and you still studied. Lovely.',
  'plan.today.finished': 'Your plan for this course is complete.',
  'plan.today.make': 'Make my study plan',

  // the one screen when starting a course (and to change a plan)
  'plan.setup.k': 'Your study plan',
  'plan.setup.title': 'When will you study?',
  'plan.setup.titleChange': 'Change your study plan',
  'plan.setup.lead': 'Pick your days and how much to do each time. You can change it any time.',
  'plan.setup.days': 'Study days',
  'plan.setup.steps': 'Steps each session',
  'plan.setup.stepsHint': 'A step is one lesson, knowledge check, exercise or the final assessment.',
  'plan.setup.step_one': '{count} step',
  'plan.setup.step_other': '{count} steps',
  'plan.setup.finish': 'You will finish by',
  'plan.setup.left_one': '{count} step left, {sessions} sessions',
  'plan.setup.left_other': '{count} steps left, {sessions} sessions',
  'plan.setup.noDays': 'Choose at least one day.',
  'plan.setup.save': 'Save my plan',
  'plan.setup.saveStart': 'Save and start',
  'plan.setup.later': 'Not now',
  'plan.setup.cancel': 'Cancel',
  'plan.setup.saving': 'Saving…',
  'plan.setup.error': 'Your plan was not saved. Check your connection and try again.',
  'plan.setup.changeNote': 'A changed plan counts from today. Your progress stays.',

  // the plan on the course map and on Account
  'plan.bar.make': 'Make a study plan for this course',
  'plan.bar.makeText': 'Choose your days and see your finish date.',
  'plan.bar.makeBtn': 'Make my plan',
  'plan.bar.change': 'Change plan',
  'plan.bar.restart': 'Restart my plan',
  'plan.bar.restartQ': 'Start your plan again from today? Your progress stays.',
  'plan.bar.restartYes': 'Yes, restart',
  'plan.bar.restarted': 'Your plan starts again from today.',
  'plan.bar.saved': 'Your plan is saved.',
  'plan.bar.error': 'That did not work. Check your connection and try again.',

  // the calendar file
  'plan.cal.button': 'Add to my calendar',
  'plan.cal.note': 'A calendar file with your study sessions at 7 pm.',
  'plan.cal.title': 'Study: {course}',
  'plan.cal.description_one': '{count} step this session. Open the course:',
  'plan.cal.description_other': '{count} steps this session. Open the course:',
  'plan.cal.name': 'Discoursia study plan',
  'plan.cal.reminder': 'Your study session starts in 15 minutes.',

  // the goal-met celebration (once a day)
  'plan.goal.k': "Today's goal",
  'plan.goal.title': 'Goal met for today',
  'plan.goal.text_one': 'You finished {count} step today.',
  'plan.goal.text_other': 'You finished {count} steps today.',
  'plan.goal.keep': 'Keep going',
  'plan.goal.fact': "today's goal met",

  // streak freezes
  'plan.freeze.saved_one': '{count} streak freeze saved',
  'plan.freeze.saved_other': '{count} streak freezes saved',
  'plan.freeze.none': 'No streak freeze yet',
  'plan.freeze.hint': 'Meet your weekly goal to earn one (you can keep two). It covers a missed day for you.',
  'plan.freeze.day': 'covered by a streak freeze',

  // Account
  'plan.acct.h': 'Your course plans',
  'plan.acct.text': 'Each course you start has its own plan. Change it, restart it from today, or add it to your calendar.',
  'plan.acct.none': 'No course plans yet. Your plan starts when you start a course.',
  'plan.acct.defaults': 'For new courses',
}
