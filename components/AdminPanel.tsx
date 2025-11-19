import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Lock, 
  Database, 
  Users, 
  HardDrive, 
  Search, 
  Eye, 
  Trash2, 
  ArrowLeft,
  RefreshCw,
  Download
} from 'lucide-react';
import { ProcessedNote } from '../types';
import { db } from '../services/storage';

const AdminPanel: React.FC = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState<ProcessedNote[]>([]);
  const [stats, setStats] = useState({ totalNotes: 0, categories: 0, totalTags: 0, storageUsed: '0 KB' });
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Mock Auth
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin') {
      setIsAuthenticated(true);
      fetchData();
    } else {
      alert('Invalid Password (Hint: admin)');
    }
  };

  const fetchData = async () => {
    setIsLoading(true);
    const data = await db.getAll();
    const statsData = await db.getStats();
    setNotes(data);
    setStats(statsData);
    setIsLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('ADMIN OVERRIDE: Delete this record permanently?')) {
      await db.delete(id);
      fetchData();
    }
  };

  const handleClearDatabase = async () => {
    if (confirm('DANGER: This will wipe all user data. Continue?') && confirm('Are you really sure?')) {
      await db.clearAll();
      fetchData();
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "clutter_killer_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-gray-900 border border-gray-800 p-8 rounded-2xl shadow-2xl">
          <div className="flex flex-col items-center mb-8">
            <div className="p-4 bg-accent/10 rounded-full mb-4">
              <Lock size={32} className="text-accent" />
            </div>
            <h1 className="text-2xl font-bold text-white">Admin Database Access</h1>
            <p className="text-gray-500 text-sm mt-2">Restricted personnel only</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Access Key</label>
              <input
                type="password"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-accent hover:bg-accent-hover text-white font-semibold py-3 rounded-lg transition-all shadow-lg shadow-accent/20"
            >
              Authenticate
            </button>
            <button 
              type="button" 
              onClick={() => navigate('/')}
              className="w-full text-gray-500 text-sm hover:text-gray-300 py-2"
            >
              Return to App
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.id.includes(search) ||
    n.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 font-sans">
      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-accent" />
          <span className="font-bold text-lg tracking-tight">Clutter Killer <span className="text-gray-500 font-normal">| Admin Console</span></span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-2">
            <ArrowLeft size={16} /> Exit
          </button>
          <div className="h-8 w-8 bg-accent rounded-full flex items-center justify-center text-white font-bold text-xs">A</div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon={<Database size={20} />} label="Total Records" value={stats.totalNotes} color="blue" />
          <StatCard icon={<HardDrive size={20} />} label="Storage Used" value={stats.storageUsed} color="purple" />
          <StatCard icon={<Users size={20} />} label="Active Categories" value={stats.categories} color="green" />
          <StatCard icon={<Eye size={20} />} label="Total Tags" value={stats.totalTags} color="orange" />
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input 
              type="text" 
              placeholder="Search by ID, Title or Category..." 
              className="w-full bg-gray-900 border border-gray-800 text-sm rounded-lg py-2.5 pl-10 pr-4 focus:border-gray-600 outline-none text-gray-300"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <button onClick={fetchData} className="p-2.5 bg-gray-900 border border-gray-800 rounded-lg hover:bg-gray-800 transition-colors text-gray-400">
              <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            </button>
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 border border-gray-800 text-blue-400 rounded-lg hover:bg-blue-900/10 text-sm font-medium transition-colors"
            >
              <Download size={18} /> Export
            </button>
            <button 
              onClick={handleClearDatabase}
              className="px-4 py-2 bg-red-900/10 border border-red-900/30 text-red-400 rounded-lg hover:bg-red-900/20 text-sm font-medium transition-colors"
            >
              Wipe Database
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-800/50 text-gray-400 uppercase text-xs font-semibold">
                <tr>
                  <th className="p-4 w-32">ID</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Created</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filteredNotes.length === 0 ? (
                   <tr>
                     <td colSpan={6} className="p-8 text-center text-gray-500">No records found in database.</td>
                   </tr>
                ) : (
                  filteredNotes.map(note => (
                    <tr key={note.id} className="hover:bg-gray-800/30 transition-colors group">
                      <td className="p-4 font-mono text-gray-500 text-xs">{note.id.slice(-6)}...</td>
                      <td className="p-4 font-medium text-white truncate max-w-xs">{note.title}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-400 border border-gray-700">
                          {note.category}
                        </span>
                      </td>
                      <td className="p-4 text-gray-400">{note.type}</td>
                      <td className="p-4 text-gray-500">{new Date(note.createdAt).toLocaleDateString()}</td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => navigate(`/note/${note.id}`)}
                            className="p-2 bg-gray-800 hover:bg-blue-900/20 text-gray-400 hover:text-blue-400 rounded transition-colors"
                            title="View User View"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(note.id)}
                            className="p-2 bg-gray-800 hover:bg-red-900/20 text-gray-400 hover:text-red-400 rounded transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-gray-800 bg-gray-850 text-xs text-gray-500 flex justify-between">
             <span>Showing {filteredNotes.length} of {notes.length} records</span>
             <span>Database Status: Online</span>
          </div>
        </div>

      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }: any) => {
  const colors: any = {
    blue: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    green: 'text-green-400 bg-green-400/10 border-green-400/20',
    orange: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex items-center gap-4 hover:border-gray-700 transition-all">
      <div className={`p-3 rounded-lg border ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
};

export default AdminPanel;