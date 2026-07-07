// 1. GLOBAL STATE DATA MIGRATION LAYER
window.AppState = {
    executive_members: [
        { id: 1, name: "N. Mkhize", role: "President", allocation: "National Executive" }
    ],
    departments: [
        { id: 1, name: "Research & Analytics", status: "Active", approval_status: "Approved", department_head: "Dr. A. Sithole", notes: "Core preservation branch" },
        { id: 2, name: "Publications & Media", status: "Active", approval_status: "Pending IYK Approval", department_head: "M. Khumalo", notes: "Awaiting final sign-off" }
    ],
    provincial_groups: [
        { id: 1, province: "Gauteng", coordinator: "T. Ndlovu", status: "Active", notes: "Weekly operational sessions" }
    ],
    projects: [
        { id: 1, title: "Oral Histories Capture", department: "Research & Analytics", project_owner: "S. Dlamini", status: "In Progress", priority: "High", start_date: "2026-01-10", deadline: "2026-12-15", requires_iyk_approval: "Yes", notes: "Ongoing fields recordings" }
    ],
    tasks: [
        { id: 1, task_title: "Transcribe Interview Tape #4", linked_project: "Oral Histories Capture", assigned_to: "L. Naidoo", department: "Research & Analytics", priority: "Urgent", status: "In Progress", due_date: "2026-07-20", requires_iyk_approval: "No", notes: "Crucial archival piece" }
    ],
    volunteers: [
        { id: 1, full_name: "Thabo Ndlovu", province: "Gauteng", department: "Publications & Media", role: "Editor", phone: "+27115550192", email: "thabo@ahv.org.za", paperwork_status: "Complete", nda_signed: "Yes", volunteer_form_signed: "Yes", ip_agreement_signed: "Yes", popia_consent_signed: "Yes", id_copy_received: "Yes", iyk_review_status: "Reviewed", status: "Active", notes: "Onboarding completed successfully" }
    ],
    meetings: [
        { id: 1, title: "Q3 Strategy Align", meeting_date: "2026-07-02", meeting_type: "Executive", attendees: "All Council Officers", decisions: "Approved media budget", action_items: "Submit brief via portal", responsible_person: "M. Khumalo", notes: "Concluded with quorum" }
    ],
    approvals: [
        { id: 1, item_title: "Oral Histories Capture", category: "Project", submitted_by: "S. Dlamini", submitted_date: "2026-06-15", status: "Pending", decision_date: "", notes: "Awaiting review" }
    ],
    collaborations: [
        { id: 1, institution_name: "Wits History Dept", contact_person: "Prof. Evans", collaboration_type: "Academic Exchange", status: "Active", requires_iyk_approval: "Yes", notes: "MOU fully completed" }
    ],
    publications: [
        { id: 1, title: "Hidden Structures Vol 2", publication_type: "Book", lead_author: "Dr. A. Sithole", department: "Research & Analytics", status: "Review", requires_iyk_approval: "Yes", notes: "Draft chapters under edit check" }
    ],
    archives: [],
    performance_reviews: []
};

// 2. COMPONENT CROSS-POPULATOR ENGINE (The Dynamic Dropdown Interactivity Engine)
window.AppStateEngine = {
    synchronizeSelectors: function() {
        // Build map targets
        const trackingDropdowns = [
            { className: '.dynamic-department-dropdown', collection: window.AppState.departments, field: 'name', placeholder: '-- Select Department --' },
            { className: '.dynamic-project-dropdown', collection: window.AppState.projects, field: 'title', placeholder: '-- Select Project --' },
            { className: '.dynamic-task-picker', collection: window.AppState.tasks, field: 'task_title', placeholder: '-- Pick Task --' },
            { className: '.dynamic-project-picker', collection: window.AppState.projects, field: 'title', placeholder: '-- Pick Project --' },
            { className: '.dynamic-volunteer-picker', collection: window.AppState.volunteers, field: 'full_name', placeholder: '-- Pick Volunteer --' },
            { className: '.dynamic-approval-picker', collection: window.AppState.approvals, field: 'item_title', placeholder: '-- Pick Approval Item --' }
        ];

        trackingDropdowns.forEach(cfg => {
            document.querySelectorAll(cfg.className).forEach(select => {
                const preservedVal = select.value;
                select.innerHTML = `<option value="">${cfg.placeholder}</option>`;
                cfg.collection.forEach(item => {
                    const option = document.createElement('option');
                    // Handle complex picker mapping configurations
                    option.value = cfg.className.includes('picker') ? item.id : item[cfg.field];
                    option.textContent = cfg.className.includes('picker') ? `${item.id} - ${item[cfg.field]}` : item[cfg.field];
                    select.appendChild(option);
                });
                select.value = preservedVal;
            });
        });
    },

    generateTableHTML: function(data, schema) {
        if (!data || data.length === 0) return `<div class="info-empty">No records captured yet.</div>`;
        let html = '<table><thead><tr>';
        schema.forEach(col => html += `<th>${col.toUpperCase().replace(/_/g, ' ')}</th>`);
        html += '</tr></thead><tbody>';
        data.forEach(row => {
            html += '<tr>';
            schema.forEach(col => html += `<td>${row[col] !== undefined ? row[col] : ''}</td>`);
            html += '</tr>';
        });
        html += '</tbody></table>';
        return html;
    }
};