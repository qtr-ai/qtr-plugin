# People, workspaces, calendars, apps and account

## Contents

- [Teams](#teams)
- [Sharing lists, goals and desks](#sharing-lists-goals-and-desks)
- [Workspaces](#workspaces)
- [Calendars](#calendars)
- [Connected apps](#connected-apps)
- [Account, notifications and support](#account-notifications-and-support)

Most of these reach other people or change connections. Confirm before each change (rule 1 in SKILL.md).

## Teams

These need a team workspace, named with `workspace`:

| The user says | Use |
|---|---|
| "How did the team's week go?" | `get_team_digest`: each person's open and done tasks and hours, how each team goal moved, and what was handed to the user |
| "What's on Priya's plate?", "What did Priya give me?" | `get_tasks` with `member` (name, username, email or "me"), and optionally `period` and `assignedBy` |
| "Everyone's load this week" | `get_team_tasks` |
| "Give this to Kim" | `update_task` with `assignee`, which replaces whoever has it. `"nobody"` unassigns everyone |
| "Give this to Kim and Ravi" | `create_task` or `update_task` with `assignees`: everyone the task is for |
| "Add Ravi to this", "Take Kim off this" | `update_task` with `addAssignees` or `removeAssignees`; the others stay on it. `bulk_update_tasks` takes both for several tasks |

- **Check-ins:** in a team workspace, the user answers the team's check-in questions once a day on check-in days (the Check in button on the Today card), or marks themselves Off.
  - Read it with `get_checkin`: whether today is a check-in day, the questions with their `questionId`, and what the user already posted. Add `team: true` for what each teammate posted today.
  - Post it with `post_checkin`: `answers` as `{ questionId, text }` for each question, or `off: true`. Draft the answers from what the user tells you (or from `get_tasks` for yesterday and today), keep each one short and in their voice, show them, and post only when they say yes: the whole team sees it (rule 1). Posting again replaces today's.
  - Take it back with `clear_checkin` (rule 1).
  - Only today's check-in can be posted or cleared, and only in a team workspace: name it with `workspace`.
- **The team plan on the Week card:** in a team workspace the Week card leads with its tasks and a tinted "Team plan" panel under the week's heading (for example W10, Nov 30 – Dec 6). The panel shows the team's plan with "Read more", "Team ›" opens the Team page beside the card (each member's plan, Check-ins, How it's going), and "Write your plan" is where the user writes their own part. Each member writes their own plan for the week, and "Write your plan" and "Plan the week with Ansel" go away once the user's own plan has text. In a team workspace, `save_week_plan` and `get_week_plan` (with `workspace`) write and read the user's own plan section, the same text as "Write your plan". The team reads it, so show the user the plan and save it only when they say yes (rule 1).
  - Read the team's week with `get_team_plans`: the team's priorities and each member's plan (the user's own is marked `you: true`). Pass `member` for one person's plan and `week` for another week. For how the week is going, use `get_team_digest` and `get_team_tasks`.
  - Write the team's priorities, the text at the top of the panel, with `save_team_priorities`. It replaces the whole text, so read it first, change what the user asked, and pass the full text back. The team sees it (rule 1).
- **Wins:** in a team workspace the user marks wins for the team: a finished task, a goal, or a few words of their own. Teammates see them in How it's going.
  - Mark one with `mark_win`: `taskId` or `goalId` for something the user is responsible for, or `text` alone (at most 140 characters). Only today's wins can be marked. Ask first (rule 1).
  - List them with `get_wins`, the user's own or a teammate's with `member`, and `from` and `to` for a range. Remove one of the user's own with `remove_win` (rule 1).

## Sharing lists, goals and desks

- **Read:**
  - `get_sharing` shows who has access to a list or goal, their role, and whether its link is on.
  - `shared_with_me` shows what others shared with the user; `mark_shared_seen` clears the "new" marks.
- **Share:**
  - `share_with` shares with someone the user already knows (a teammate, or someone shared with before).
  - `invite_to_card` invites by email.
  - `set_share_link` turns the link on or off (`canEdit` lets link visitors edit).
- **Stop sharing:** `remove_from_card` takes someone off, or cancels an invite. `stop_sharing_with_desk` stops sharing with everyone on a desk.
- **Join:** `keep_shared_item` joins a list, goal or desk the user opened from a share link.
- **Desks:** `list_desks` shows saved desks and roles; `share_desk` shares one by email.
- **Names:** cards are named by `cardType` (`list` or `goal`) and `cardName` or `cardId`. People are named by name or email.

## Workspaces

- **Read:** `list_workspaces` shows the user's workspaces and their role in each. `list_members` shows a workspace's members and pending invites.
- **Create and edit:** `create_workspace`, `rename_workspace`, and `set_workspace_icon` (owner only).
- **Invite:** `invite_member` sends an email invite. `create_invite_link` and `revoke_invite_link` manage the invite link (owner only).
- **Members:**
  - `remove_member` removes someone. What they made passes to the owner.
  - `change_member_role` hands ownership to another member, and the user becomes a member.
  - `leave_workspace`: an owner must hand the workspace over first.

Tools work in the user's personal workspace unless a call names another:
- To read, add or plan in a team workspace, pass its name or id from `list_workspaces` as `workspace`. The tools that list, add or plan take it, such as `get_tasks`, `get_team_tasks`, `create_task`, `get_goals` and `get_day_brief`; `tools.md` shows which.
- Changing, completing or deleting an item by its id works in any workspace the user is in, without `workspace`.
- Switching workspace in the QTR app doesn't change where these tools work.

## Calendars

- **Read:** `list_calendars` lists connected Google and Outlook calendars, which are on, and where new events and timed tasks go. Answer "how many calendars?" from its summary.
- **Settings:**
  - `set_calendar_visibility` shows or hides a calendar.
  - `set_default_calendar` chooses where new events or timed tasks go.
  - `create_task` with `calendarId` puts one timed task on a chosen calendar.
- **Sync:** `sync_calendar_now` pulls the latest events. `discover_calendars` adds calendars created since connecting.
- **Disconnect:** `disconnect_calendar` disconnects one calendar or a whole account (rule 1).
- **Connect:** connecting needs the user's sign-in. With QTR open, `ui_command` with `start_connect` (`provider: "google"` or `"outlook"`) starts it.

## Connected apps

Asana, Todoist, ClickUp, Linear, Google Tasks and Microsoft To Do can sync both ways. Microsoft Planner, Trello, Monday, Notion, Jira, Intercom, Freshdesk, HubSpot and Salesforce are read-only, except that ticking or unticking a task in QTR marks it done or not done in the app: it completes or reopens the Planner, HubSpot or Salesforce task or the Trello card, sets the Monday or Notion status, moves the Jira issue to Done or back, or closes or reopens the ticket or conversation. Editing or deleting their tasks in QTR changes nothing in the app:

- **Read:** `list_connections` shows status, paused or needs-reconnect, two-way sync, and what syncs. `browse_integration` looks at an app's workspaces, projects or lists, and their tasks. For Google Tasks, Microsoft To Do and Microsoft Planner it shows the lists or plans only, not their tasks.
- **Sync:** `sync_integration_now` syncs now. `pause_integration` and `resume_integration` pause and resume.
- **Settings:** `update_integration_settings` sets the QTR workspace it syncs with, which projects or lists sync, the default project, and two-way sync.
- **Sending tasks:** `export_tasks_to_integration` sends chosen tasks, or every open task, to the app (rule 1).
- **Disconnect:** `disconnect_integration`. Its tasks stay in QTR unless `removeTasks` is true (rule 1).
- **Connect:** `ui_command` with `start_connect` (`provider` `asana`, `todoist`, `clickup`, `linear`, `google-tasks`, `microsoft-todo`, `microsoft-planner`, `jira`, `trello`, `monday`, `notion`, `intercom`, `freshdesk`, `hubspot`, `salesforce`, `github`, `gitlab`, `slack`, `google-meet` or `zoom`) while QTR is open.
- **Dates:** a due date removed in a connected app comes off the task in QTR too. For apps that sync both ways, a change made in QTR since then keeps the date.
- **Ticks that fail:** if a read-only app can't be reached when a task is ticked, QTR keeps trying for a few days, so the tick still reaches the app once it is back.
- **Linear:** the issues assigned to the user arrive as tasks with the Linear badge, and ticking one off in QTR marks it done in Linear. Its teams are what the other apps call projects, in `browse_integration` and the sync settings. Comments from Linear aren't read; `get_app_comments` covers Asana, Todoist and ClickUp.
- **Google Tasks and Microsoft To Do:** sync both ways like Todoist. Tasks come in from the lists the user picks (all if none), and creating, editing, completing or deleting in QTR changes the app. New QTR tasks go to the list picked for new tasks on the connection, or the default list if none. These apps keep only the date of a due: a due time set in QTR goes to them as the date only, and QTR keeps the time. Each has its own sign-in, separate from the calendar connection, and shows under "Add a connection" only where QTR has set it up. If a box on Google's sign-in screen is left unticked, QTR refuses the Google Tasks connection and asks the user to connect again with every box ticked.
- **Microsoft Planner:** read only apart from the tick, and it needs a work or school Microsoft account (personal Microsoft accounts can't connect it). The Planner tasks assigned to the user arrive. Ticking one in QTR completes it in Planner and unticking sets it back to not started; editing it in QTR changes nothing in Planner. Changes arrive at the full check (about every 30 minutes) or with `sync_integration_now`.
- **Jira:** the Jira Cloud issues assigned to the user arrive as tasks, and ticking one off in QTR moves the issue to Done in Jira (unticking moves it back; if its workflow has no step to Done the tick stays in QTR, and if it has no step back the issue stays Done in Jira and the task leaves QTR at the next full check). Title, description and date edits stay in QTR only. QTR never creates Jira issues, and `export_tasks_to_integration` and two-way sync don't apply to Jira. `browse_integration` shows the open Jira issues assigned to the user (those whose status category isn't Done).
- **Trello, Monday and Notion (read-only, but the tick goes back):** the two-way, default-project and sending bullets above don't apply to them: editing or deleting a task in QTR changes nothing in the app, and `export_tasks_to_integration` doesn't apply. Ticking a task marks it done in the app and unticking marks it not done, as each app defines done below. `browse_integration` doesn't list their tasks. `sync_integration_now`, `pause_integration`, `resume_integration` and `disconnect_integration` work on any connection.
  - **Trello:** the cards the user is a member of. Done when the due date is marked complete or the card is archived. Ticking marks the card complete; unticking marks it not complete and brings an archived card back.
  - **Monday:** the items assigned to the user on boards with a people column. A board without one comes in only when picked, with every item. Done when the status column shows a status label Monday counts as done. Ticking sets that column to the done label; unticking clears it.
  - **Notion:** with no databases picked, only the shared databases that have a people property and a Status or Checkbox property, and in them the rows whose first people property includes the user. A database without a people property comes in only when picked, with every row. Done when the Status shows an option in the "Complete" group, or, in a database with no Status property, when the first checkbox is ticked. Ticking sets the Status to the first "Complete" option (or ticks the checkbox); unticking sets the first "To-do" option (or unticks it).
  - **Timing:** Trello has no quick check, so changes come in at the full check (about every 30 minutes) or `sync_integration_now`. Monday changes come in about every 2 hours, because Monday caps an app's calls per day, or straight away with `sync_integration_now`. Notion changes come in within about 5 minutes.
- **Intercom and Freshdesk (read-only, but status goes back):** they only send tickets and conversations into QTR. Ticking a task closes or resolves it in the app and unticking reopens it; title, notes and date edits stay in QTR; sending QTR tasks to the app isn't available, and deleting a task in QTR leaves the ticket alone. The two-way, default-project and sending bullets above don't apply to them, and `export_tasks_to_integration` doesn't apply. `browse_integration` lists their open items assigned to the user. Connecting Freshdesk needs the user's own input: the company address and an API key.
  - **Intercom:** the open and snoozed conversations assigned to the admin the user approved. Ticking closes the conversation, unticking reopens it.
  - **Freshdesk:** the tickets assigned to the user that aren't resolved or closed, custom statuses included. Ticking marks the ticket Resolved, unticking sets it back to Open.
  - **Timing:** a quick check about every 5 minutes, a full check about every 30 minutes (an item reassigned away leaves QTR then), or `sync_integration_now`.
- **HubSpot and Salesforce (read-only, but the tick goes back):** the two-way, default-project and sending bullets above don't apply: editing or deleting a task in QTR changes nothing in the app, and `export_tasks_to_integration` doesn't apply. Ticking a task completes it in the app (HubSpot: completed; Salesforce: the org's first closed status, usually Completed) and unticking reopens it (HubSpot: not started; Salesforce: the default open status). `browse_integration` lists their open tasks owned by the user. Connecting needs the user's own sign-in and approval in the app, as the person whose tasks should come in.
  - **HubSpot:** the CRM tasks owned by the user, each linking back to the task record. Tasks not completed come in as tasks, completed ones as done. A due date lands on the day it falls on in the user's own time zone.
  - **Salesforce:** the Salesforce Tasks assigned to the user, each linking back to the task. Open tasks come in as tasks, closed ones as done. A due date lands on that same day; a task with no due date comes in without one. Only orgs that sign in at login.salesforce.com (production and Developer Edition) can connect, and the org needs an edition with API access: Enterprise, Unlimited, Performance and Developer, and Professional only if API access has been added; sandbox orgs (test.salesforce.com) can't yet. If the user's edition or profile doesn't allow API access, tell them to ask their Salesforce admin to turn on API access for their profile.
  - **Timing:** a quick check about every 5 minutes, a full check about every 30 minutes (a task reassigned away, or a deleted task, leaves QTR then), or `sync_integration_now`.
- **GitHub and GitLab (read-only):** the open issues assigned to the user arrive as tasks, plus pull or merge requests waiting for their review as "Review: …" tasks (GitLab also brings merge requests assigned to them). Each links back and keeps its milestone or due day. Closed, merged or unassigned items are marked done. Nothing goes back to the app. GitHub only sees private repos where the QTR GitHub app is installed. Quick check about every 5 minutes, full check about every 30 minutes.
- **Slack (no task sync):** `/qtr add` or the "Add to QTR" message shortcut puts a task in the inbox; a DM or mention asks Ansel; `/qtr plan`, `/qtr wins` and `/qtr checkin` post to the channel. It can also post the daily plan and Friday wins, and send nudges as DMs, when those are on in its settings.
- **Google Meet and Zoom (meeting notes, no tasks):** about every 10 minutes QTR brings the user's recent meetings that have a transcript into Meetings, with the usual notes. Meet needs a Google Workspace plan with transcripts on; Zoom needs cloud recording with audio transcripts.

## Account, notifications and support

| The user says | Use |
|---|---|
| "What's my time zone?" | `get_profile` (also the first day of the week, theme and preferences) |
| "Change my name", "dark theme", "hide completed tasks" | `update_profile` (`name`, `theme`, `calendarView`, `showCompletedTasks`) |
| "Cancel my plan", "Can I get a refund?" | The user's own step: `ui_command` with `open_settings` and `section: "plan-billing"`. Cancel there offers to keep Pro until the end of the period (no refund), or to end it now: a full refund of what they paid if the latest charge is within 7 days, otherwise a prorated refund for the unused days. The dialog shows the exact amount. No tool cancels or refunds, so don't promise one |
| "Start my week on Monday", "I moved to London" | `update_week_and_time_settings` (rule 1) |
| "What plan am I on?", "How much AI do I have left?" | `get_plan` |
| "When does my Pro end?", "I got an email that my Pro features end" | `get_plan`: `proEndsAt` is when Pro from a Pro code or grant ends. Seven days before, QTR emails a reminder with Keep Pro. Keeping Pro is the user's own step: `ui_command` with `open_upgrade` opens "Choose your plan", where Keep Pro saves a card and charges first on the day the free Pro ends. Without it, the Pro features end that day and the account is on Free; tasks, goals and notes stay. A subscriber whose renewal QTR turned off gets the same email, and Keep Pro there turns renewal back on |
| "What's my score?", "...my streak?" | `get_score`, `get_streak` |
| "What's my referral link?" | `get_referral_link` |
| "Anything new for me?" | `get_notifications` (the bell) |
| "Stop the daily email" | `get_notification_settings`, then `update_notification_settings` |
| "Tell the QTR team..." | `send_feedback` (rule 1) |
| "Something's broken" | `report_problem` (rule 1) |
| "Did support reply?" | `get_my_tickets`, then `reply_to_ticket` (rule 1) |
