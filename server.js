import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

// Local development server. It runs the exact same handlers Vercel serves from
// api/, so the login and permission checks behave the same locally and in
// production. Do not add route logic here: change the file in api/ instead.
import auth from './api/auth.js';
import bugReports from './api/bug-reports.js';
import changePassword from './api/change-password.js';
import importSubmissions from './api/import-submissions.js';
import parentInvites from './api/parent-invites.js';
import staffUsers from './api/staff-users.js';
import submissions from './api/submissions.js';
import submitIntake from './api/submit-intake.js';

const app = express();
app.use(express.json({ limit: '10mb' }));

const routes = {
  '/api/auth': auth,
  '/api/bug-reports': bugReports,
  '/api/change-password': changePassword,
  '/api/import-submissions': importSubmissions,
  '/api/parent-invites': parentInvites,
  '/api/staff-users': staffUsers,
  '/api/submissions': submissions,
  '/api/submit-intake': submitIntake,
};

for (const [path, handler] of Object.entries(routes)) {
  app.all(path, (req, res) => handler(req, res));
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
