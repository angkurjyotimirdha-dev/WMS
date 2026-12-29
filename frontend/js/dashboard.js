const API_BASE = 'http://localhost:5000/api';

let currentUser = null;
let currentComplaints = [];

document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  if (!token || !user) {
    window.location.href = 'index.html';
    return;
  }
  currentUser = JSON.parse(user);
  document.getElementById('user-name').textContent = `Welcome, ${currentUser.name}`;
  if (currentUser.role === 'admin') {
    document.getElementById('admin-nav').classList.remove('hidden');
  }
  setupMap();
  loadComplaints();
  setupEventListeners();
});

let map, marker;

function setupMap() {
  if (map) {
    return;
  }

  const defaultCoords = [20.5937, 78.9629]; // India center
  map = L.map('map').setView(defaultCoords, 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  map.on('click', function(e) {
    const { lat, lng } = e.latlng;
    if (marker) {
      marker.setLatLng([lat, lng]);
    } else {
      marker = L.marker([lat, lng]).addTo(map);
    }
    document.getElementById('complaint-location').value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  });

  setTimeout(() => {
    map.invalidateSize();
  }, 200);
}

function setupEventListeners() {
  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  });
  document.getElementById('dashboard-tab').addEventListener('click', () => {
    showSection('dashboard');
  });
  document.getElementById('submit-tab').addEventListener('click', () => {
    showSection('submit');
  });
  document.getElementById('admin-tab').addEventListener('click', () => {
    showSection('admin');
    loadAdminComplaints();
  });
  document.getElementById('complaint-form').addEventListener('submit', submitComplaint);
  document.getElementById('apply-filters').addEventListener('click', () => {
    loadAdminComplaints();
  });
}

function showSection(section) {
  document.querySelectorAll('nav button').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`${section}-tab`).classList.add('active');
  document.querySelectorAll('main > div').forEach(div => div.classList.add('hidden'));
  document.getElementById(`${section}-section`).classList.remove('hidden');

  if (section === 'submit' && map) {
    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  }
}

async function loadComplaints() {
  try {
    const response = await fetch(`${API_BASE}/complaints`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    if (response.ok) {
      currentComplaints = await response.json();
      renderComplaints(currentComplaints, 'complaints-list', false);
    } else {
      showMessage('Failed to load complaints', 'error');
    }
  } catch (error) {
    showMessage('An error occurred', 'error');
  }
}

async function loadAdminComplaints() {
  const wasteType = document.getElementById('filter-waste-type').value;
  const status = document.getElementById('filter-status').value;
  let url = `${API_BASE}/complaints`;
  const params = [];
  if (wasteType) params.push(`waste_type=${wasteType}`);
  if (status) params.push(`status=${status}`);
  if (params.length) url += '?' + params.join('&');
  try {
    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    if (response.ok) {
      const complaints = await response.json();
      renderComplaints(complaints, 'admin-complaints-list', true);
    } else {
      showMessage('Failed to load complaints', 'error');
    }
  } catch (error) {
    showMessage('An error occurred', 'error');
  }
}

function renderComplaints(complaints, containerId, isAdmin) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  container.classList.add('complaints-grid');
  if (complaints.length === 0) {
    container.classList.remove('complaints-grid');
    container.innerHTML = '<div class="no-complaints">No complaints found.</div>';
    return;
  }
  complaints.forEach(complaint => {
    const card = document.createElement('div');
    card.className = 'complaint-card';
    card.innerHTML = `
      <h3 class="complaint-title">${complaint.waste_type.charAt(0).toUpperCase() + complaint.waste_type.slice(1)}</h3>
      <div class="complaint-details">
        <p class="complaint-description">${complaint.description}</p>
        <p><strong>Reported By:</strong> ${complaint.name}</p>
        <p><strong>Location:</strong> ${complaint.location}</p>
        <p><strong>Status:</strong> <span class="status-badge status-${complaint.status.replace(/\s+/g, '-').toLowerCase()}">${complaint.status}</span></p>
        <p><strong>Submitted:</strong> ${new Date(complaint.created_at).toLocaleDateString()}</p>
      </div>
      ${complaint.image_path ? 
        `<img src="http://localhost:5000/uploads/${complaint.image_path}" alt="waste image" />` 
        : ''
      }
      ${isAdmin ? `<div class="admin-actions">
        <select id="status-${complaint.id}">
          <option value="pending" ${complaint.status === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="in progress" ${complaint.status === 'in progress' ? 'selected' : ''}>In Progress</option>
          <option value="completed" ${complaint.status === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
        <button class="btn-update" onclick="updateStatus(${complaint.id})">Update</button>
        <button class="btn-delete" onclick="deleteComplaint(${complaint.id})">Delete</button>
      </div>` : (complaint.status === 'pending' ? `<button class="btn-edit" onclick="editComplaint(${complaint.id})">Edit</button>` : '')}
    `;
    container.appendChild(card);
  });
}

async function submitComplaint(e) {
  e.preventDefault();
  const formData = new FormData();
  formData.append('name', document.getElementById('complaint-name').value);
  formData.append('location', document.getElementById('complaint-location').value);
  formData.append('waste_type', document.getElementById('waste-type').value);
  formData.append('description', document.getElementById('description').value);
  const image = document.getElementById('image').files[0];
  if (image) formData.append('image', image);
  try {
    const response = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
      body: formData
    });
    const data = await response.json();
    if (response.ok) {
      showMessage('Complaint submitted successfully', 'success');
      document.getElementById('complaint-form').reset();
      loadComplaints();
      showSection('dashboard');
    } else {
      showMessage(data.message, 'error');
    }
  } catch (error) {
    showMessage('An error occurred', 'error');
  }
}

async function updateStatus(id) {
  const status = document.getElementById(`status-${id}`).value;
  try {
    const response = await fetch(`${API_BASE}/complaints/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ status })
    });
    if (response.ok) {
      showMessage('Status updated successfully', 'success');
      loadAdminComplaints();
    } else {
      const data = await response.json();
      showMessage(data.message, 'error');
    }
  } catch (error) {
    showMessage('An error occurred', 'error');
  }
}

async function deleteComplaint(id) {
  if (!confirm('Are you sure you want to delete this complaint?')) return;
  try {
    const response = await fetch(`${API_BASE}/complaints/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    if (response.ok) {
      showMessage('Complaint deleted successfully', 'success');
      loadAdminComplaints();
      loadComplaints();
    } else {
      const data = await response.json();
      showMessage(data.message, 'error');
    }
  } catch (error) {
    showMessage('An error occurred', 'error');
  }
}

function editComplaint(id) {
  const complaint = currentComplaints.find(c => c.id === id);
  if (!complaint) return;
  document.getElementById('complaint-name').value = complaint.name;
  document.getElementById('complaint-location').value = complaint.location;
  document.getElementById('waste-type').value = complaint.waste_type;
  document.getElementById('description').value = complaint.description;
  // Note: Image editing not implemented for simplicity
  showSection('submit');
  // Change submit button to update
  const submitBtn = document.querySelector('#complaint-form button[type="submit"]');
  submitBtn.textContent = 'Update Complaint';
  document.getElementById('complaint-form').onsubmit = (e) => updateComplaintForm(e, id);
}

async function updateComplaintForm(e, id) {
  e.preventDefault();
  const formData = new FormData();
  formData.append('name', document.getElementById('complaint-name').value);
  formData.append('location', document.getElementById('complaint-location').value);
  formData.append('waste_type', document.getElementById('waste-type').value);
  formData.append('description', document.getElementById('description').value);
  const image = document.getElementById('image').files[0];
  if (image) formData.append('image', image);
  try {
    const response = await fetch(`${API_BASE}/complaints/${id}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
      body: formData
    });
    const data = await response.json();
    if (response.ok) {
      showMessage('Complaint updated successfully', 'success');
      document.getElementById('complaint-form').reset();
      const submitBtn = document.querySelector('#complaint-form button[type="submit"]');
      submitBtn.textContent = 'Submit Complaint';
      document.getElementById('complaint-form').onsubmit = submitComplaint;
      loadComplaints();
      showSection('dashboard');
    } else {
      showMessage(data.message, 'error');
    }
  } catch (error) {
    showMessage('An error occurred', 'error');
  }
}

function showMessage(message, type) {
  const messageDiv = document.getElementById('message');
  messageDiv.textContent = message;
  messageDiv.className = type;
  setTimeout(() => {
    messageDiv.textContent = '';
    messageDiv.className = '';
  }, 3000);
}