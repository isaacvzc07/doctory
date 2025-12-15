const API_BASE = import.meta.env.DEV ? 'http://localhost:3001' : '';

export async function chatTurn({ message, history = [], intake, userId, images }) {
  // Use local API for development, Netlify functions for production
  const endpoint = import.meta.env.DEV ? `${API_BASE}/api/chat` : '/.netlify/functions/chat';
  
  const r = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, intake, userId, images })
  });
  if (!r.ok) {
    const error = new Error('API error');
    error.status = r.status;
    throw error;
  }
  return r.json();
}

export async function findSpecialists({ specialty, city, lat, lon, radius }) {
  const endpoint = import.meta.env.DEV ? `${API_BASE}/api/specialists` : '/api/specialists';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ specialty, city, lat, lon, radius })
  });
  if (!res.ok) throw new Error('Network error');
  return res.json();
}

export async function checkFreeQuestionsEligibility(userId) {
  const endpoint = import.meta.env.DEV 
    ? `${API_BASE}/api/free-questions/${userId}/eligibility` 
    : `/.netlify/functions/free-questions/${userId}/eligibility`;
    
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  });
  if (!res.ok) throw new Error('Network error');
  return res.json();
}
