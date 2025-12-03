import React, { useState } from 'react';
import { API } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const [form, setForm] = useState({ username:'', password:''});
  const nav = useNavigate();

  const submit = async () => {
    try {
      const res = await API.post('/auth/login', form);
      localStorage.setItem('token', res.data.token);
      nav('/dash');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="app">
      <div style={{maxWidth:460, margin:'30px auto'}}>
        <div className="card">
          <h2 style={{margin:0}}>Welcome back</h2>
          <p className="small">Login to continue to Unified Methor Pvt Ltd - Weather Dashboard</p>
          <div style={{marginTop:12}}>
            <input className="input" placeholder="Username" value={form.username}
              onChange={e=>setForm((prev) => {return {prev, username:e.target.value}})}/>
            <input className="input" placeholder="Password" type="password" value={form.password}
              onChange={e=>setForm((prev) => {return{...form, password:e.target.value}})} style={{marginTop:8}}/>
            <div style={{display:'flex',gap:8,marginTop:10}}>
              <button className="btn" onClick={submit}>Login</button>
              <button className="btn" onClick={()=>nav('/register')} style={{opacity:0.9}}>Register</button>
            </div>
          </div>
        </div>
        <div style={{textAlign:'center', marginTop:8}} className="small">Internship project UI preview</div>
      </div>
    </div>
  );
}
