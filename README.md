# Job Application Tracker

A full-stack web app to track job/internship applications — status, deadlines, and notes — built because manually tracking 50+ applications in a spreadsheet stopped working.

## Why I built this

As a final-year CS student applying to internships across dozens of companies, I needed a way to track application status, interview stages, and follow-ups without losing track of anything. Instead of another spreadsheet, I built this as an opportunity to work with a modern JS framework, real authentication, and cloud deployment end to end.

## Features

- **User authentication** — JWT-based signup/login, passwords hashed with Werkzeug
- **Application tracking** — add, view, and manage applications with company, role, status, date applied, job link, and notes
- **Status pipeline** — track each application through Applied → OA → Interview → Offer/Rejected
- **Secure by design** — every API route is scoped to the authenticated user; no user can see another user's data
- **Responsive UI** — built with React and Tailwind CSS

## Tech Stack

**Frontend:** React (Vite), React Router, Tailwind CSS
**Backend:** Flask, Flask-SQLAlchemy, Flask-JWT-Extended
**Database:** MySQL
**Deployment:** AWS (EC2, RDS) — *in progress*

## Architecture

```
job-tracker/
├── backend/          # Flask REST API
│   ├── app.py        # App entrypoint, blueprint registration
│   ├── models.py     # SQLAlchemy models (User, Application)
│   ├── config.py     # Environment-based configuration
│   └── routes/
│       ├── auth.py           # /register, /login
│       └── applications.py   # CRUD for applications
└── frontend/         # React SPA
    └── src/
        ├── pages/     # Login, Register, Dashboard
        └── utils/     # API client
```

## API Endpoints

| Method | Endpoint              | Description                  | Auth Required |
|--------|------------------------|-------------------------------|----------------|
| POST   | `/api/register`        | Create a new user account     | No             |
| POST   | `/api/login`            | Log in, returns JWT           | No             |
| GET    | `/api/applications`     | List current user's applications | Yes         |
| POST   | `/api/applications`     | Create a new application      | Yes            |
| PUT    | `/api/applications/:id`| Update an application          | Yes            |
| DELETE | `/api/applications/:id`| Delete an application          | Yes            |

## Running Locally

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
# Create a .env file with DATABASE_URL and JWT_SECRET_KEY
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Roadmap

- [ ] Deploy backend to AWS EC2 + RDS
- [ ] Deploy frontend (S3/CloudFront or same EC2)
- [ ] Edit/delete applications from the UI
- [ ] Dashboard analytics (response rate, status breakdown chart)
- [ ] Email reminders for upcoming deadlines

## License

MIT
