import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ShieldCheck, ShieldAlert, RefreshCw, Cpu, Globe } from 'lucide-react';

const API_BASE = "http://127.0.0.1:8000/api";

function App() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/clients/`);
      setClients(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleToggle = async (target, isBlocked, mode, ipRef) => {
    const action = isBlocked ? 'unblock' : 'block';
    try {
      // On utilise le nouvel endpoint BlockAction (à mettre à jour dans urls.py)
      await axios.post(`${API_BASE}/block/`, { target, action, mode, ip_ref: ipRef });
      fetchClients();
    } catch (err) { alert("Erreur MikroTik"); }
  };

  useEffect(() => { fetchClients(); }, []);

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm mb-8 border border-slate-200">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight uppercase italic flex items-center gap-2">
              <Globe className="text-blue-600" /> Firewall Control Center
            </h1>
            <p className="text-slate-400 text-sm">Administration des flux GNS3 / MikroTik</p>
          </div>
          <button onClick={fetchClients} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all">
            <RefreshCw size={22} className={loading ? "animate-spin" : ""} />
          </button>
        </header>

        <div className="grid grid-cols-1 gap-6">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
            <table className="w-full text-left">
              <thead className="bg-slate-800 text-slate-200 uppercase text-[11px] tracking-widest font-bold">
                <tr>
                  <th className="p-5">Device / Host</th>
                  <th className="p-5 text-center">Filtrage IP (L3)</th>
                  <th className="p-5 text-center">Filtrage MAC (L2)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {clients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50 transition-all">
                    <td className="p-5">
                      <div className="font-bold text-slate-800 text-base">{client['host-name'] || "Poste GNS3"}</div>
                      <div className="text-slate-400 font-mono text-xs">{client.address} • {client['mac-address']}</div>
                    </td>
                    
                    {/* TOGGLE IP */}
                    <td className="p-5">
                      <div className="flex flex-col items-center gap-2">
                        <StatusBadge isBlocked={client.is_blocked_ip} />
                        <ToggleButton 
                          isBlocked={client.is_blocked_ip} 
                          onClick={() => handleToggle(client.address, client.is_blocked_ip, 'ip', client.address)}
                          label="IP"
                        />
                      </div>
                    </td>

                    {/* TOGGLE MAC */}
                    <td className="p-5">
                      <div className="flex flex-col items-center gap-2">
                        <StatusBadge isBlocked={client.is_blocked_mac} />
                        <ToggleButton 
                          isBlocked={client.is_blocked_mac} 
                          onClick={() => handleToggle(client['mac-address'], client.is_blocked_mac, 'mac', client.address)}
                          label="MAC"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sous-composants pour plus de clarté
const StatusBadge = ({ isBlocked }) => (
  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${isBlocked ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
    {isBlocked ? "Bloqué" : "Actif"}
  </span>
);

const ToggleButton = ({ isBlocked, onClick, label }) => (
  <button 
    onClick={onClick}
    className={`px-4 py-2 rounded-xl w-32 text-xs font-black transition-all shadow-md active:scale-95 ${isBlocked ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-slate-800 text-white shadow-slate-300'}`}
  >
    {isBlocked ? `DEBLOQUER ${label}` : `BLOQUER ${label}`}
  </button>
);

export default App;