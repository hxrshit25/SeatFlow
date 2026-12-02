# SeatFlow — Examination Seat Allocation System

**Academic project prototype for Lovely Professional University (LPU).**  
This is an independent student project and is not an official university product or connected to LPU systems.

## What is included

- Responsive dark admin dashboard
- Student directory: add, search, delete and CSV import/export
- Examination session management
- Exam-room management with configurable rows and columns
- Rule-based seating allocation with room-capacity validation
- Optional subject-group distribution and buffer-seat spacing
- Room-wise visual seating matrix
- CSV reports for students, exams, rooms and generated allocations
- Print-friendly seating plan
- Browser local storage so demo changes persist on the same device/browser

## Run locally

1. Extract the ZIP.
2. Open `index.html` in a browser, or open the folder in VS Code and use the Live Server extension.
3. The dashboard starts with editable sample records.
4. Add your own students, exams and rooms, then open **Seat allocation** and generate a plan.

## Deploy

This is a static website. You can deploy the folder directly to:
- Vercel (choose the project folder; no build command required)
- Netlify (publish directory is the project root)
- GitHub Pages

No backend environment variables or build step are required.

## CSV student import format

The first row must contain headers. Supported header names include:
`name, registrationId, programme, semester, subject, email`

Example:

```csv
name,registrationId,programme,semester,subject,email
Aarav Sharma,12214567,B.Tech CSE,4,CS301,aarav@example.com
Ananya Verma,12214568,B.Tech CSE,4,CS302,ananya@example.com
```

## Important project limitations

- Data is stored in the current browser using `localStorage`; it is not a multi-user database.
- The sample allocation engine is a client-side demonstration, not a production examination allocation service.
- It checks configured capacity and assigns each candidate once in the generated plan. Buffer-seat spacing is best-effort when room capacity is tight.
- Before any real examination use, integrate authenticated admin access, a server-side database, audit logs, backups, privacy controls and institution-approved allocation rules.
- Always verify student records, exam details and seating outputs before operational use.
