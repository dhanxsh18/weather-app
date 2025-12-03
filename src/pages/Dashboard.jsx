import React, { useEffect, useState } from 'react';
import { API, authHeaders } from '../services/api';
import { Chart, ArcElement, CategoryScale, LinearScale, LineElement, PointElement } from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';
Chart.register(ArcElement, CategoryScale, LinearScale, LineElement, PointElement);

export default function Dashboard(){
  const [profile, setProfile] = useState(null);
  const [city, setCity] = useState('');
  const [citiesData, setCitiesData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(()=>{ loadProfile(); },[]);

  const loadProfile = async () => {
    try {
      const res = await API.get('/user/profile', { headers: authHeaders() });
      setProfile(res.data);
      if (res.data?.trackedCities?.length) fetchMultiple(res.data.trackedCities);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCity = async (c) => {
    setLoading(true);
    try {
      const res = await API.get('/weather/city', { params: { city:c }});
      return res.data;
    } catch (err) {
      return { error: err.response?.data?.message || err.message, name:c };
    } finally { setLoading(false); }
  };

  const fetchMultiple = async (cities) => {
    if(!cities.length) return;
    setLoading(true);
    try {
      const res = await API.get('/weather/multiple', { params: { cities: cities.join(',') }});
      setCitiesData(res.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const addCity = async () => {
    if (!city) return;
    const data = await fetchCity(city);
    const newList = [...citiesData.filter(d=>d.name !== data.name), data];
    setCitiesData(newList);
    // save tracked to profile if logged
    if (profile) {
      const tracked = Array.from(new Set([...(profile.trackedCities||[]), data.name]));
      await API.post('/user/tracked', { trackedCities: tracked }, { headers: authHeaders() });
      setProfile({...profile, trackedCities: tracked});
    }
    setCity('');
  };

  const removeCity = async (name) => {
    const filtered = citiesData.filter(d=>d.name !== name);
    setCitiesData(filtered);
    if (profile) {
      const tracked = (profile.trackedCities||[]).filter(c=>c !== name);
      await API.post('/user/tracked', { trackedCities: tracked }, { headers: authHeaders() });
      setProfile({...profile, trackedCities: tracked});
    }
  };

  // Prepare chart data: line chart of temperatures for cities (mocked as single-point each time)
  const lineData = {
    labels: citiesData.map(c => c.name || c.city || (c?.name||'Unknown')),
    datasets: [{
      label: 'Temperature (°C)',
      data: citiesData.map(c => c.main ? c.main.temp : null),
      fill: false,
      tension: 0.4,
      borderWidth: 2,
      pointRadius: 4
    }]
  };

  const pieData = {
    labels: citiesData.map(c => c.name || c.city || 'Unknown'),
    datasets: [{
      label: 'Temperature share',
      data: citiesData.map(c => Math.max(0, c.main ? Math.round(c.main.temp) : 0))
    }]
  };

  const logout = () => { localStorage.removeItem('token'); window.location.href='/login'; };

  return (
    <div className="app">
      <div className="header">
        <div className="brand">
          <div className="logo">UM</div>
          <div>
            <div className="h-title">Unified Methor — Weather Dashboard</div>
            <div className="small">Track multiple cities (Chennai, Tirunelveli, etc.)</div>
          </div>
        </div>
        <div className="controls">
          <div className="small">{profile ? profile.username : 'Guest'}</div>
          <button className="btn" onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="grid">
        <div>
          <div className="card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <h3 style={{margin:0}}>Quick Add City</h3>
              <div className="small">Add up to 6 tracked cities</div>
            </div>
            <div className="searchRow">
              <input value={city} onChange={e=>setCity(e.target.value)} className="input" placeholder="e.g. Chennai"/>
              <button className="btn" onClick={addCity}>Add</button>
            </div>

            <div className="cityList" style={{marginTop:12}}>
              {citiesData.length === 0 && <div className="small">No cities tracked yet — add Chennai or Tirunelveli</div>}
              {citiesData.map((c, idx)=>(
                <div key={idx} className="cityItem">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                    <div>
                      <div style={{fontWeight:700}}>{c.name || c.city}</div>
                      <div className="small">{c.weather ? c.weather[0].description : c.error || ''}</div>
                    </div>
                    <div style={{textAlign:'right'}}>
                      <div style={{fontSize:20,fontWeight:700}}>{c.main ? Math.round(c.main.temp)+'°C' : '--'}</div>
                      <div className="small">{c.main ? 'Feels '+Math.round(c.main.feels_like)+'°C' : ''}</div>
                    </div>
                  </div>
                  <div style={{display:'flex',gap:8,marginTop:8}}>
                    <button className="btn" onClick={()=>fetchCity(c.name).then(data=>{
                      // replace
                      setCitiesData(prev => prev.map(p => p.name===data.name ? data : p));
                    })}>Refresh</button>
                    <button className="btn" onClick={()=>removeCity(c.name)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{marginTop:12}}>
            <h3 style={{marginTop:0}}>Detailed City View</h3>
            {citiesData.map((c, i)=>(
              <div key={i} style={{marginTop:12, padding:12, borderRadius:10, background:'rgba(255,255,255,0.02)'}}>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <div>
                    <div style={{fontSize:16,fontWeight:700}}>{c.name}</div>
                    <div className="small">{c.sys ? c.sys.country : ''} • {c.weather ? c.weather[0].main : ''}</div>
                  </div>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontSize:22,fontWeight:800}}>{c.main ? Math.round(c.main.temp)+'°C' : '--'}</div>
                    <div className="small">Humidity: {c.main ? c.main.humidity+'%' : '--'}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="card">
            <h3 style={{marginTop:0}}>Temperature Comparison</h3>
            <div className="chartWrap">
              <Line data={lineData} />
            </div>
          </div>

          <div className="card" style={{marginTop:12}}>
            <h3 style={{marginTop:0}}>Temperature Distribution</h3>
            <div className="chartWrap">
              <Pie data={pieData} />
            </div>
          </div>

          <div className="card" style={{marginTop:12}}>
            <h4 style={{margin:0}}>Notes</h4>
            <div className="small" style={{marginTop:8}}>
              - This dashboard fetches live weather from OpenWeather (use YOUR API key in backend .env).<br/>
              - Use Chennai and Tirunelveli for your internship demo. Add both cities and show the charts.<br/>
              - The backend stores tracked cities per user.
            </div>
          </div>
        </div>
      </div>

      <div className="footer">Unified Methor Pvt Ltd - Internship Weather Dashboard</div>
    </div>
  );
}
