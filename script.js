// Login form submit
formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = formLogin.email.value.trim();
    const password = formLogin.password.value.trim();

    try {
        const res = await fetch('http://localhost:5000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (res.ok) {
            authToken = data.token;
            currentUser  = data.user;
            parentEmailSpan.textContent = `Parent: ${currentUser .email}`;
            hideModal();
            showDashboard();
        } else {
            alert(data.error || 'Login failed');
        }
    } catch (err) {
        alert('Server error. Please try again later.');
    }
});

// Register form submit
formRegister.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = formRegister.name.value.trim();
    const email = formRegister.email.value.trim();
    const password = formRegister.password.value.trim();
    const studentId = formRegister.studentId.value.trim();

    try {
        const res = await fetch('http://localhost:5000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, studentId }),
        });
        const data = await res.json();
        if (res.ok) {
            authToken = data.token;
            currentUser  = data.user;
            parentEmailSpan.textContent = `Parent: ${currentUser .email}`;
            hideModal();
            showDashboard();
        } else {
            alert(data.error || 'Registration failed');
        }
    } catch (err) {
        alert('Server error. Please try again later.');
    }
});

// Show dashboard and load overview tab
function showDashboard() {
    dashboardSection.style.display = 'block';
    document.querySelector('section.hero').style.display = 'none';
    document.querySelector('section.features').style.display = 'none';
    dashboardContent.innerHTML = '<p>Loading...</p>';
    loadOverview();
}

// Logout
logoutBtn.addEventListener('click', () => {
    authToken = null;
    currentUser  = null;
    dashboardSection.style.display = 'none';
    document.querySelector('section.hero').style.display = 'block';
    document.querySelector('section.features').style.display = 'block';
});

// Navigation tab click
navItems.forEach(item => {
    item.addEventListener('click', () => {
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        const tab = item.getAttribute('data-tab');
        if (tab === 'overview') loadOverview();
        else if (tab === 'academic') loadAcademic();
        else if (tab === 'attendance') loadAttendance();
        else if (tab === 'notifications') loadNotifications();
        else if (tab === 'messages') loadMessages();
    });
});

// Fetch student data helper
async function fetchStudentData(endpoint) {
    try {
        const res = await fetch(`http://localhost:5000/api/${endpoint}`, {
            headers: { Authorization: `Bearer ${authToken}` },
        });
        if (!res.ok) throw new Error('Failed to fetch');
        return await res.json();
    } catch {
        alert('Failed to load data. Please try again.');
        return null;
    }
}

// Load Overview tab
async function loadOverview() {
    dashboardContent.innerHTML = '<p>Loading overview...</p>';
    const student = await fetchStudentData('student');
    if (!student) return;
    dashboardContent.innerHTML = `
        <div class="dashboard-card">
            <h3><i class="fas fa-user-graduate"></i> Student Information</h3>
            <p><strong>Name:</strong> ${student.name}</p>
            <p><strong>Grade:</strong> ${student.grade}</p>
            <p><strong>Student ID:</strong> ${student.id}</p>
        </div>
        <div class="dashboard-card">
            <h3><i class="fas fa-chart-pie"></i> Overall Performance</h3>
            <div class="stats-grid">
                <div class="stat-item">
                    <div class="stat-value">${calculateAverageGrade(student.grades)}%</div>
                    <div class="stat-label">Average Grade</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${student.attendance}%</div>
                    <div class="stat-label">Attendance</div>
                </div>
            </div>
        </div>
    `;
}

// Calculate average grade helper
function calculateAverageGrade(grades) {
    const values = Object.values(grades);
    const sum = values.reduce((a, b) => a + b, 0);
    return (sum / values.length).toFixed(1);
}

// Load Academic tab
async function loadAcademic() {
    dashboardContent.innerHTML = '<p>Loading academic data...</p>';
    const grades = await fetchStudentData('grades');
    if (!grades) return;
    let html = `<div class="dashboard-card"><h3><i class="fas fa-book"></i> Grades</h3><table style="width:100%; border-collapse: collapse;">
        <thead><tr><th style="border-bottom:1px solid #ccc; padding:8px; text-align:left;">Subject</th><th style="border-bottom:1px solid #ccc; padding:8px; text-align:left;">Score (%)</th></tr></thead><tbody>`;
    for (const [subject, score] of Object.entries(grades)) {
        html += `<tr><td style="padding:8px; border-bottom:1px solid #eee;">${capitalize(subject)}</td><td style="padding:8px; border-bottom:1px solid #eee;">${score}</td></tr>`;
    }
    html += '</tbody></table></div>';
    dashboardContent.innerHTML = html;
}

// Load Attendance tab
async function loadAttendance() {
    dashboardContent.innerHTML = '<p>Loading attendance data...</p>';
    const attendanceData = await fetchStudentData('attendance');
    if (!attendanceData) return;
    dashboardContent.innerHTML = `
        <div class="dashboard-card">
            <h3><i class="fas fa-calendar-check"></i> Attendance</h3>
            <p>Attendance Percentage: <strong>${attendanceData.attendance}%</strong></p>
            <p>Detailed attendance calendar and records can be implemented here.</p>
        </div>
    `;
}

// Load Notifications tab (placeholder)
function loadNotifications() {
    dashboardContent.innerHTML = `
        <div class="dashboard-card">
            <h3><i class="fas fa-bell"></i> Notifications</h3>
            <ul>
                <li>Parent-Teacher Meeting on Oct 15, 2023</li>
                <li>Science Fair on Oct 22, 2023</li>
                <li>Mid-Term Exams Nov 5-9, 2023</li>
            </ul>
        </div>
    `;
}

// Load Messages tab (placeholder)
function loadMessages() {
    dashboardContent.innerHTML = `
        <div class="dashboard-card">
            <h3><i class="fas fa-envelope"></i> Messages</h3>
            <p>No new messages.</p>
        </div>
    `;
}

// Capitalize helper
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}