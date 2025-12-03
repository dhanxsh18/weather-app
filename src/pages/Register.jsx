import React, { useState } from 'react';
import { API } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Register(){
  const [form, setForm] = useState({ username:'', password:''});
  const nav = useNavigate();

  const submit = async () => {
    try {
      await API.post('/auth/register', form);
      alert('Registered. Please login.');
      nav('/login');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="app">
      <div style={{maxWidth:460, margin:'30px auto'}}>
        <div className="card">
          <h2 style={{margin:0}}>Create account</h2>
          <p className="small">Register for Unified Methor Pvt Ltd - Weather Dashboard</p>
          <div style={{marginTop:12}}>
            <input className="input" placeholder="Username" value={form.username}
              onChange={e=>setForm({...form, username:e.target.value})}/>
            <input className="input" placeholder="Password" type="password" value={form.password}
              onChange={e=>setForm({...form, password:e.target.value})} style={{marginTop:8}}/>
            <div style={{display:'flex',gap:8,marginTop:10}}>
              <button className="btn" onClick={submit}>Register</button>
              <button className="btn" onClick={()=>nav('/login')} style={{opacity:0.9}}>Back</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
