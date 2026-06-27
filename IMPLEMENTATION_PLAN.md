# GoalOS Full Implementation Plan

## 1. Product Direction
GoalOS is an AI-first goal navigation platform.

The user journey should be:
1. Land on the marketing/home page.
2. Create an account or log in.
3. Start onboarding with a single long-term goal.
4. Generate an AI roadmap.
5. See a personal dashboard only after authentication.
6. Open roadmap details, task cards, analytics, and calendar from the dashboard.

Important rule:
- The dashboard must not be visible as a generic public screen.
- All personal data must be gated behind authentication.
- Each user should only see their own roadmaps, tasks, analytics, and streaks.

## 2. Backend-first architecture

### Current backend modules already implemented
- Authentication routes and services
- User model and profile flow
- Roadmap and task models
- GoalOS generation flow
- Scheduling engine
- Analytics service
- Express app bootstrap

### Backend responsibilities
- Authenticate every request.
- Enforce ownership of roadmaps and tasks.
- Generate roadmap tasks once with AI.
- Persist roadmap structure in MongoDB.
- Build deterministic daily schedules from task data.
- Return dashboard, analytics, and schedule payloads to the frontend.

## 3. API contract to support the full UI

### Auth
- POST /auth/register
- POST /auth/login
- POST /auth/logout
- POST /auth/refresh-token
- GET /auth/me

### Roadmaps
- POST /goalos/generate
- GET /roadmaps
- GET /roadmaps/:id
- PATCH /roadmaps/:id
- DELETE /roadmaps/:id

### Tasks
- GET /roadmaps/:id/tasks
- POST /roadmaps/:id/tasks
- PATCH /tasks/:id
- DELETE /tasks/:id

### Scheduling and progress
- GET /roadmaps/:id/schedule
- POST /roadmaps/:id/complete-day
- GET /roadmaps/:id/analytics

### Frontend requirement from backend
The frontend should receive:
- user profile
- active roadmap summary
- task list
- schedule for today and upcoming days
- progress stats
- milestone status
- streak and XP data if later added

## 4. Frontend flow that should be built

### Screen 1 — Landing page
- Public page
- Hero section
- CTA to sign up or log in
- No personal data shown

### Screen 2 — Auth page
- Sign up / log in toggle
- Form validation
- Redirect to onboarding after success

### Screen 3 — Onboarding page
- Goal input
- Hours slider
- Daily available minutes slider
- Generate roadmap CTA
- Loading state with AI steps animation

### Screen 4 — Dashboard page
- Must appear only after authentication
- Show:
  - greeting
  - today’s date
  - current goal
  - today’s focus
  - remaining minutes
  - progress ring
  - tasks for today
  - next milestone
  - AI coach teaser

### Screen 5 — Roadmap detail page
- Timeline or milestone view
- Expandable task cards
- Status markers
- Resource links
- Completion controls

### Screen 6 — Analytics page
- Completion rate
- consistency trend
- remaining hours
- estimated finish date
- missed days summary

### Screen 7 — Profile / achievements page
- avatar
- level
- streak
- completed goals
- earned achievements

## 5. Backend implementation phases

### Phase 1 — Authentication-first foundation
Goals:
- Make auth flow reliable and production-ready
- Ensure JWT handling works across frontend requests
- Protect all roadmap and analytics routes

Tasks:
- Validate refresh-token flow
- Return consistent auth payloads for frontend
- Add secure token storage guidance for the client
- Make /auth/me return a clean profile object

### Phase 2 — Roadmap ownership and access control
Goals:
- Ensure each roadmap is scoped to one authenticated user
- Prevent cross-user access

Tasks:
- Enforce userId checks in roadmap and task routes
- Return only the current user’s roadmaps in GET /roadmaps
- Restrict roadmap detail, task, schedule, and analytics routes to the owner

### Phase 3 — Roadmap generation and persistence
Goals:
- Make roadmap creation smooth and reliable
- Save generated tasks as persistent data

Tasks:
- Improve the goal generation payload validation
- Ensure tasks are stored with correct orderIndex and durations
- Add status tracking for roadmap progress
- Add fallback logic when Gemini fails

### Phase 4 — Scheduling and daily planning
Goals:
- Turn roadmap tasks into a real daily plan

Tasks:
- Improve schedule generation for today and next 7 days
- Return a structured schedule payload for the dashboard
- Support task completion state in the schedule
- Ensure deterministic scheduling rules remain AI-free

### Phase 5 — Dashboard data layer
Goals:
- Provide the exact data shape the frontend needs

Tasks:
- Create a dashboard summary endpoint or extend existing endpoints
- Return:
  - today’s tasks
  - remaining minutes
  - completion percentage
  - estimated finish
  - next milestone
- Keep response payloads lightweight and predictable

### Phase 6 — Task lifecycle improvements
Goals:
- Allow real progress updates from the UI

Tasks:
- Add task completion endpoint
- Mark tasks complete/incomplete
- Recalculate progress after updates
- Update roadmap status when all tasks are done

### Phase 7 — Analytics and motivation layer
Goals:
- Make the dashboard feel alive and personalized

Tasks:
- Return consistency metrics
- Return milestone completion data
- Return streak-like progress data
- Prepare the structure for XP and achievements later

### Phase 8 — Hardening and production readiness
Goals:
- Make the app reliable for real usage

Tasks:
- Add rate limiting
- Improve validation errors
- Add logging
- Add tests for auth, roadmap generation, and scheduling
- Add environment-based config for production

## 6. Frontend implementation order

### Step 1 — Routing and auth shell
- Create route structure
- Create protected route wrapper
- Add auth context and token handling

### Step 2 — Auth screens
- Register/login UI
- Redirect to onboarding after success

### Step 3 — Onboarding experience
- Goal form
- slider inputs
- generation screen
- success redirect to dashboard

### Step 4 — Dashboard implementation
- Show only authenticated user data
- Pull roadmap, tasks, progress, and schedule from backend
- Keep dashboard as the hub, not the only screen

### Step 5 — Roadmap and task detail screens
- Show timeline and task cards
- Allow task completion and updates

### Step 6 — Analytics, calendar, and profile
- Add views for stats and progress
- Add profile summary and achievements later

## 7. UI/UX rule set for the app
- Landing page is public.
- Dashboard and roadmap screens are private.
- No personal roadmap state should appear before auth.
- Each primary screen should have one clear action.
- The app should feel premium, calm, and motivating.

## 8. Definition of done for the MVP
The MVP is complete when:
- a user can register and log in
- a user can create a goal and generate a roadmap
- a user sees a personal dashboard after auth
- a user can see their tasks and schedule
- a user can mark tasks complete
- analytics reflect progress
- the app feels like a premium personal growth operating system

## 9. Recommended next implementation sequence
1. Finalize auth flow and protected routes
2. Build onboarding and roadmap generation UI
3. Build dashboard from backend data
4. Build roadmap detail and task management UI
5. Build analytics and profile screens
6. Polish animations and empty states

This plan keeps the architecture backend-first and ensures the UI is built around real authenticated user journeys instead of showing everything on one generic dashboard.
- Daily scheduling works
- User can mark tasks complete

### Milestone 4
- Analytics dashboard is live

## 9. Risk Areas to Handle Early
- Gemini output schema drift
- Invalid AI JSON responses
- Permission leakage between users
- Scheduling edge cases with daily limits
- Overly complex roadmap generation that slows requests

## 10. Recommendation
Implement this in phases, starting from a lean MVP and expanding into a scalable SaaS architecture. The first version should focus on one thing very well: convert a single long-term goal into a structured, schedulable roadmap and help the user progress daily.
