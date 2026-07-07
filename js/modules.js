// 1. DATA RE-COMPILER & INTERACTIVE RENDERING CORE
function refreshApplicationData() {
    // Sync active selection pools first
    window.AppStateEngine.synchronizeSelectors();

    const state = window.AppState;
    const engine = window.AppStateEngine;

    // A. AGGREGATE DASHBOARD COUNTERS
    const actDeps = state.departments.filter(d => d.status === "Active").length;
    const penDeps = state.departments.filter(d => d.approval_status === "Pending IYK Approval").length;
    const actProjs = state.projects.filter(p => p.status === "In Progress").length;
    const urgTasks = state.tasks.filter(t => t.priority === "Urgent").length;
    const penApps = state.approvals.filter(a => a.status === "Pending").length;
    const pubProg = state.publications.filter(p => ["Drafting", "Review", "Pending IYK Approval"].includes(p.status)).length;

    document.getElementById('m-execs').textContent = state.executive_members.length;
    document.getElementById('m-act-dep').textContent = actDeps;
    document.getElementById('m-pen-dep').textContent = penDeps;
    document.getElementById('m-act-proj').textContent = actProjs;
    document.getElementById('m-urg-task').textContent = urgTasks;
    document.getElementById('m-pen-app').textContent = penApps;
    document.getElementById('m-volunteers').textContent = state.volunteers.length;
    document.getElementById('m-collabs').textContent = state.collaborations.length;
    document.getElementById('m-pub-prog').textContent = pubProg;

    // B. RENDER PRIORITY ALERTS
    const dashboardPending = state.approvals.filter(a => a.status === "Pending");
    document.getElementById('dash-approvals-table').innerHTML = engine.generateTableHTML(dashboardPending, ['item_title', 'category', 'submitted_by', 'submitted_date', 'status']);
    
    const dashboardUrgent = state.tasks.filter(t => t.priority === "Urgent");
    document.getElementById('dash-tasks-table').innerHTML = engine.generateTableHTML(dashboardUrgent, ['task_title', 'linked_project', 'assigned_to', 'status', 'due_date']);

    // C. DASHBOARD SUB-TAB ARRAYS
    document.getElementById('dash-tab-projects').innerHTML = engine.generateTableHTML(state.projects, ['title', 'department', 'project_owner', 'status', 'priority', 'deadline']);
    document.getElementById('dash-tab-deps').innerHTML = engine.generateTableHTML(state.departments, ['name', 'status', 'approval_status', 'department_head']);
    document.getElementById('dash-tab-pubs').innerHTML = engine.generateTableHTML(state.publications, ['title', 'publication_type', 'lead_author', 'status', 'requires_iyk_approval']);
    document.getElementById('dash-tab-meetings').innerHTML = engine.generateTableHTML(state.meetings, ['title', 'meeting_date', 'meeting_type', 'responsible_person']);

    // D. REFRESH STANDARD TABLES
    document.getElementById('executives-table-container').innerHTML = engine.generateTableHTML(state.executive_members, ['name', 'role', 'allocation']);
    document.getElementById('departments-table-container').innerHTML = engine.generateTableHTML(state.departments, ['name', 'status', 'approval_status', 'department_head', 'notes']);
    document.getElementById('provinces-table-container').innerHTML = engine.generateTableHTML(state.provincial_groups, ['province', 'coordinator', 'status', 'notes']);
    document.getElementById('projects-table-container').innerHTML = engine.generateTableHTML(state.projects, ['title', 'department', 'project_owner', 'status', 'priority', 'start_date', 'deadline', 'requires_iyk_approval', 'notes']);
    document.getElementById('tasks-table-container').innerHTML = engine.generateTableHTML(state.tasks, ['task_title', 'linked_project', 'assigned_to', 'department', 'priority', 'status', 'due_date', 'requires_iyk_approval', 'notes']);
    document.getElementById('meetings-table-container').innerHTML = engine.generateTableHTML(state.meetings, ['title', 'meeting_date', 'meeting_type', 'attendees', 'decisions', 'action_items', 'responsible_person', 'notes']);
    document.getElementById('approvals-table-container').innerHTML = engine.generateTableHTML(state.approvals, ['item_title', 'category', 'submitted_by', 'submitted_date', 'status', 'decision_date', 'notes']);
    document.getElementById('collaborations-table-container').innerHTML = engine.generateTableHTML(state.collaborations, ['institution_name', 'contact_person', 'collaboration_type', 'status', 'requires_iyk_approval', 'notes']);
    document.getElementById('publications-table-container').innerHTML = engine.generateTableHTML(state.publications, ['title', 'publication_type', 'lead_author', 'department', 'status', 'requires_iyk_approval', 'notes']);

    // E. VOLUNTEERS KPI & CARD GENERATION (Streamlit Expander Recreation)
    document.getElementById('v-total').textContent = state.volunteers.length;
    document.getElementById('v-comp').textContent = state.volunteers.filter(v => v.paperwork_status === "Complete").length;
    document.getElementById('v-pend').textContent = state.volunteers.filter(v => v.paperwork_status !== "Complete").length;
    document.getElementById('v-iyk').textContent = state.volunteers.filter(v => v.iyk_review_status === "Pending IYK Review").length;
    document.getElementById('volunteers-table-container').innerHTML = engine.generateTableHTML(state.volunteers, ['full_name', 'province', 'department', 'role', 'status', 'paperwork_status']);

    let cardsHtml = '';
    state.volunteers.forEach(v => {
        cardsHtml += `
        <div class="vol-card">
            <div class="vol-summary" onclick="this.nextElementSibling.classList.toggle('hidden')">
                <span>👤 ${v.full_name} | ${v.province} | ${v.department}</span> <span>[Click to Expand]</span>
            </div>
            <div class="vol-details hidden">
                <div>
                    <div class="mock-media-box">📷 Profile Photo<br>(${v.full_name.split(' ')[0].toLowerCase()}.png)</div>
                    <div class="mock-media-box">🎥 Video Bio Clip<br>(intro_clip.mp4)</div>
                </div>
                <div>
                    <p><strong>Role:</strong> ${v.role}</p><p><strong>Phone:</strong> ${v.phone}</p><p><strong>Email:</strong> ${v.email}</p><p><strong>Status:</strong> ${v.status}</p>
                    <p><strong>IYK Review Status:</strong> ${v.iyk_review_status}</p><br>
                    <h5>Paperwork Checklist</h5>
                    <p>NDA Signed: ${v.nda_signed} | Form Complete: ${v.volunteer_form_signed} | IP Agreement: ${v.ip_agreement_signed} | POPIA: ${v.popia_consent_signed} | ID Copy: ${v.id_copy_received}</p><br>
                    <h6>Notes:</h6><p>${v.notes}</p>
                </div>
            </div>
        </div>`;
    });
    document.getElementById('volunteer-cards-container').innerHTML = cardsHtml || '<div class="info-empty">No profile metrics found.</div>';

    // F. ARCHIVES SEARCH FILTERING PIPELINE
    const searchVal = document.getElementById('archive-search-input').value.toLowerCase();
    const filteredArchives = state.archives.filter(item => Object.values(item).some(val => String(val).toLowerCase().includes(searchVal)));
    document.getElementById('archives-table-container').innerHTML = engine.generateTableHTML(filteredArchives, ['title', 'archive_category', 'department', 'author_owner', 'keywords', 'confidentiality_level', 'approval_status']);

    // G. PERFORMANCE SCORES RE-COMPILATION
    document.getElementById('performance-table-container').innerHTML = engine.generateTableHTML(state.performance_reviews, ['person_name', 'person_category', 'department', 'review_period', 'overall_score', 'reviewer']);
    document.getElementById('perf-count').textContent = state.performance_reviews.length;
    if(state.performance_reviews.length > 0) {
        const scores = state.performance_reviews.map(r => r.overall_score);
        document.getElementById('perf-avg').textContent = (scores.reduce((a,b)=>a+b, 0) / scores.length).toFixed(2);
        document.getElementById('perf-max').textContent = Math.max(...scores).toFixed(2);
    } else {
        document.getElementById('perf-avg').textContent = '0';
        document.getElementById('perf-max').textContent = '0';
    }
}

// 2. FORM ACTION EVENT ROUTERS (CRUD Triggers)
document.getElementById('form-add-department').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.departments.push({
        id: window.AppState.departments.length + 1,
        name: document.getElementById('dep-name').value,
        status: document.getElementById('dep-status').value,
        approval_status: document.getElementById('dep-app-status').value,
        department_head: document.getElementById('dep-head').value,
        notes: document.getElementById('dep-notes').value
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-province').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.provincial_groups.push({
        id: window.AppState.provincial_groups.length + 1,
        province: document.getElementById('prov-name').value,
        coordinator: document.getElementById('prov-coord').value,
        status: document.getElementById('prov-status').value,
        notes: document.getElementById('prov-notes').value
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-project').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.projects.push({
        id: window.AppState.projects.length + 1,
        title: document.getElementById('proj-title').value,
        department: document.getElementById('proj-dep').value,
        project_owner: document.getElementById('proj-owner').value,
        status: document.getElementById('proj-status').value,
        priority: document.getElementById('proj-priority').value,
        start_date: document.getElementById('proj-start').value,
        deadline: document.getElementById('proj-deadline').value,
        requires_iyk_approval: document.getElementById('proj-iyk').value,
        notes: document.getElementById('proj-notes').value
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-task').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.tasks.push({
        id: window.AppState.tasks.length + 1,
        task_title: document.getElementById('task-title').value,
        linked_project: document.getElementById('task-proj').value,
        assigned_to: document.getElementById('task-assign').value,
        department: document.getElementById('task-dep').value,
        priority: document.getElementById('task-priority').value,
        status: document.getElementById('task-status').value,
        due_date: document.getElementById('task-due').value,
        requires_iyk_approval: document.getElementById('task-iyk').value,
        notes: document.getElementById('task-notes').value
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-volunteer').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.volunteers.push({
        id: window.AppState.volunteers.length + 1,
        full_name: document.getElementById('vol-name').value,
        province: document.getElementById('vol-province').value,
        department: document.getElementById('vol-dep').value,
        role: document.getElementById('vol-role').value,
        phone: document.getElementById('vol-phone').value,
        email: document.getElementById('vol-email').value,
        paperwork_status: document.getElementById('vol-paperwork').value,
        nda_signed: document.getElementById('vol-nda').value,
        volunteer_form_signed: document.getElementById('vol-form').value,
        ip_agreement_signed: document.getElementById('vol-ip').value,
        popia_consent_signed: document.getElementById('vol-popia').value,
        id_copy_received: document.getElementById('vol-id').value,
        iyk_review_status: document.getElementById('vol-iyk-status').value,
        status: document.getElementById('vol-status').value,
        notes: document.getElementById('vol-notes').value
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-meeting').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.meetings.push({
        id: window.AppState.meetings.length + 1,
        title: document.getElementById('meet-title').value,
        meeting_date: document.getElementById('meet-date').value,
        meeting_type: document.getElementById('meet-type').value,
        attendees: document.getElementById('meet-attendees').value,
        decisions: document.getElementById('meet-decisions').value,
        action_items: document.getElementById('meet-actions').value,
        responsible_person: document.getElementById('meet-resp').value,
        notes: document.getElementById('meet-notes').value
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-approval').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.approvals.push({
        id: window.AppState.approvals.length + 1,
        item_title: document.getElementById('app-title').value,
        category: document.getElementById('app-cat').value,
        submitted_by: document.getElementById('app-by').value,
        submitted_date: document.getElementById('app-date').value,
        status: document.getElementById('app-status').value,
        decision_date: document.getElementById('app-decision-notes').value,
        notes: window.AppState.approvals.length + 1
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-collaboration').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.collaborations.push({
        id: window.AppState.collaborations.length + 1,
        institution_name: document.getElementById('col-inst').value,
        contact_person: document.getElementById('col-contact').value,
        collaboration_type: document.getElementById('col-type').value,
        status: document.getElementById('col-status').value,
        requires_iyk_approval: document.getElementById('col-iyk').value,
        notes: document.getElementById('col-notes').value
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-publication').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.publications.push({
        id: window.AppState.publications.length + 1,
        title: document.getElementById('pub-title').value,
        publication_type: document.getElementById('pub-type').value,
        lead_author: document.getElementById('pub-author').value,
        department: document.getElementById('pub-dep').value,
        status: document.getElementById('pub-status').value,
        requires_iyk_approval: document.getElementById('pub-iyk').value,
        notes: document.getElementById('pub-notes').value
    });
    this.reset(); refreshApplicationData();
});

document.getElementById('form-add-archive').addEventListener('submit', function(e) {
    e.preventDefault();
    window.AppState.archives.push({
        id: window.AppState.archives.length + 1,
        title: document.getElementById('arch-title').value,
        archive_category: document.getElementById('arch-cat').value,
        department: document.getElementById('arch-dep').value,
        author_owner: document.getElementById('arch-owner').value,
        linked_project: document.getElementById('arch-proj').value,
        keywords: document.getElementById('arch-keywords').value,
        confidentiality_level: document.getElementById('arch-conf').value,
        approval_status: document.getElementById('arch-status').value,
        notes: document.getElementById('arch-notes').value
    });
    this.reset(); refreshApplicationData();
});

// RANGE ELEMENT SYNCHRONIZATION RUNNER
document.querySelectorAll('input[type="range"]').forEach(input => {
    input.addEventListener('input', function() { this.nextElementSibling.textContent = this.value; });
});

document.getElementById('form-add-review').addEventListener('submit', function(e) {
    e.preventDefault();
    const sum = ['score-task', 'score-attend', 'score-comm', 'score-research', 'score-part', 'score-proto', 'score-docs']
                .reduce((acc, id) => acc + parseInt(document.getElementById(id).value), 0);
    const avg = parseFloat((sum / 7).toFixed(2));

    window.AppState.performance_reviews.push({
        person_name: document.getElementById('rev-name').value,
        person_category: document.getElementById('rev-cat').value,
        department: document.getElementById('rev-dep').value,
        review_period: document.getElementById('rev-period').value,
        reviewer: document.getElementById('rev-reviewer').value,
        overall_score: avg,
        strengths: document.getElementById('rev-strengths').value,
        review_date: document.getElementById('rev-date').value
    });
    this.reset(); document.querySelectorAll('.range-val').forEach(s => s.textContent = '3'); refreshApplicationData();
});

// H. OFFICE CONTROL HUB - OPERATION MUTATION HANDLERS
document.getElementById('form-ctrl-task').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('ctrl-task-select').value);
    const match = window.AppState.tasks.find(t => t.id === id);
    if(match) {
        match.status = document.getElementById('ctrl-task-status').value;
        match.priority = document.getElementById('ctrl-task-priority').value;
        match.notes = document.getElementById('ctrl-task-notes').value;
        alert('Task state successfully updated!'); refreshApplicationData();
    }
});
document.getElementById('form-ctrl-proj').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('ctrl-proj-select').value);
    const match = window.AppState.projects.find(p => p.id === id);
    if(match) {
        match.status = document.getElementById('ctrl-proj-status').value;
        match.priority = document.getElementById('ctrl-proj-priority').value;
        match.notes = document.getElementById('ctrl-proj-notes').value;
        alert('Project state successfully updated!'); refreshApplicationData();
    }
});
document.getElementById('form-ctrl-vol').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('ctrl-vol-select').value);
    const match = window.AppState.volunteers.find(v => v.id === id);
    if(match) {
        match.paperwork_status = document.getElementById('ctrl-vol-paperwork').value;
        match.nda_signed = document.getElementById('ctrl-vol-nda').value;
        match.volunteer_form_signed = document.getElementById('ctrl-vol-form').value;
        match.ip_agreement_signed = document.getElementById('ctrl-vol-ip').value;
        match.popia_consent_signed = document.getElementById('ctrl-vol-popia').value;
        match.id_copy_received = document.getElementById('ctrl-vol-id').value;
        match.iyk_review_status = document.getElementById('ctrl-vol-iyk').value;
        match.notes = document.getElementById('ctrl-vol-notes').value;
        alert('Volunteer record state successfully updated!'); refreshApplicationData();
    }
});
document.getElementById('form-ctrl-app').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = parseInt(document.getElementById('ctrl-app-select').value);
    const match = window.AppState.approvals.find(a => a.id === id);
    if(match) {
        match.status = document.getElementById('ctrl-app-status').value;
        match.decision_date = document.getElementById('ctrl-app-decision').value;
        match.notes = document.getElementById('ctrl-app-notes').value;
        alert('IYK Board Approval Decision recorded!'); refreshApplicationData();
    }
});

// I. MANAGEMENT REPORT COMPILER & DOWNLOAD MATRIX
let consolidatedReportText = '';
document.getElementById('btn-generate-report').addEventListener('click', function() {
    const s = window.AppState;
    const notes = document.getElementById('report-custom-notes').value;
    
    consolidatedReportText = `AFRICAN HIDDEN VOICES (AHV)
OFFICE EXECUTIVE BRIEF

Prepared by: AHV Office System (Modular JS Web Architecture)

1. INSTITUTIONAL OVERVIEW
Structured summary of current operational data arrays.

2. OPERATIONAL SNAPSHOT
Total Departments: ${s.departments.length}
Active Departments: ${s.departments.filter(d=>d.status==='Active').length}
Pending Departments: ${s.departments.filter(d=>d.approval_status==='Pending IYK Approval').length}

Total Projects: ${s.projects.length}
Projects In Progress: ${s.projects.filter(p=>p.status==='In Progress').length}

Total Tasks: ${s.tasks.length}
Urgent Tasks: ${s.tasks.filter(t=>t.priority==='Urgent').length}

Total Volunteers: ${s.volunteers.length}
Total Meetings: ${s.meetings.length}
Total Collaborations: ${s.collaborations.length}
Total Publications: ${s.publications.length}

Pending IYK Approval Items: ${s.approvals.filter(a=>a.status==='Pending').length}

3. GOVERNANCE AND APPROVAL MATTERS
All records requiring IYK protocol review must sit pending until verified.

4. OFFICE ADDITIONAL NOTES
${notes || 'None added.'}`;

    document.getElementById('report-output-box').value = consolidatedReportText;
    document.getElementById('btn-download-report').classList.remove('hidden');
});

document.getElementById('btn-download-report').addEventListener('click', function() {
    const blob = new Blob([consolidatedReportText], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'AHV_Office_Executive_Brief.txt';
    link.click();
});

// J. ARCHIVE INSTANT TEXT-SEARCH EVENT LISTENER
document.getElementById('archive-search-input').addEventListener('input', refreshApplicationData);

// K. FRAMEWORK ROUTING & SUB-TAB CONTROLLERS
document.querySelectorAll('.menu-item').forEach(m => {
    m.addEventListener('click', function() {
        document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
        document.querySelectorAll('.view-panel').forEach(v => v.classList.add('hidden'));
        this.classList.add('active');
        document.getElementById(`view-${this.dataset.target}`).classList.remove('hidden');
    });
});

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const container = this.closest('.tab-container');
        container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        container.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
        this.classList.add('active');
        document.getElementById(this.dataset.tab).classList.remove('hidden');
    });
});

// INITIAL SYSTEM TRIGGER
window.addEventListener('DOMContentLoaded', refreshApplicationData);