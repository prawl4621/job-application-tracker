import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApplications, createApplication } from '../utils/api';

function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const [companyName, setCompanyName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [status, setStatus] = useState('applied');
  const [dateApplied, setDateApplied] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [notes, setNotes] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    loadApplications();
  }, []);

  const loadApplications = async () => {
    const data = await getApplications(token);
    if (!Array.isArray(data)) {
      localStorage.removeItem('token');
      navigate('/login');
      return;
    }
    setApplications(data);
    setLoading(false);
  };

  const handleAddApplication = async (e) => {
    e.preventDefault();

    await createApplication(token, {
      company_name: companyName,
      role_title: roleTitle,
      status: status,
      date_applied: dateApplied,
      job_link: jobLink,
      notes: notes,
    });

    setCompanyName('');
    setRoleTitle('');
    setStatus('applied');
    setDateApplied('');
    setJobLink('');
    setNotes('');
    setShowForm(false);

    loadApplications();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-white text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Job Applications</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold"
            >
              {showForm ? 'Cancel' : '+ Add Application'}
            </button>
            <button
              onClick={handleLogout}
              className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded font-semibold"
            >
              Logout
            </button>
          </div>
        </div>

        {showForm && (
          <form
            onSubmit={handleAddApplication}
            className="bg-slate-800 p-6 rounded-lg mb-8"
          >
            <div className="grid grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                placeholder="Company Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="p-3 rounded bg-slate-700 text-white placeholder-slate-400"
                required
              />
              <input
                type="text"
                placeholder="Role Title"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="p-3 rounded bg-slate-700 text-white placeholder-slate-400"
                required
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="p-3 rounded bg-slate-700 text-white"
              >
                <option value="applied">Applied</option>
                <option value="oa">OA</option>
                <option value="interview">Interview</option>
                <option value="offer">Offer</option>
                <option value="rejected">Rejected</option>
              </select>
              <input
                type="date"
                value={dateApplied}
                onChange={(e) => setDateApplied(e.target.value)}
                className="p-3 rounded bg-slate-700 text-white"
                required
              />
              <input
                type="text"
                placeholder="Job Link (optional)"
                value={jobLink}
                onChange={(e) => setJobLink(e.target.value)}
                className="p-3 rounded bg-slate-700 text-white placeholder-slate-400 col-span-2"
              />
              <textarea
                placeholder="Notes (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="p-3 rounded bg-slate-700 text-white placeholder-slate-400 col-span-2"
                rows="3"
              />
            </div>
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-semibold"
            >
              Save Application
            </button>
          </form>
        )}

        <div className="space-y-4">
          {applications.length === 0 ? (
            <p className="text-slate-400">No applications yet. Add your first one!</p>
          ) : (
            applications.map((app) => (
              <div key={app.id} className="bg-slate-800 p-4 rounded-lg flex justify-between items-center">
                <div>
                  <h3 className="text-white font-semibold text-lg">{app.company_name}</h3>
                  <p className="text-slate-400">{app.role_title}</p>
                  <p className="text-slate-500 text-sm">Applied: {app.date_applied}</p>
                </div>
                <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm capitalize">
                  {app.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;