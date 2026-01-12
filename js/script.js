document.addEventListener('DOMContentLoaded', () => {
    // --- Application State ---
    const state = {
        navStack: ['url-screen'],
        chartInstances: {},
        currentIncidentFilter: 'Open',
        currentDashboardTab: 'Incidents',
        captchaText: '',
        isFabMenuOpen: false,
        allModules: [],
        plants: [],
        departments: [],
        incidents: [],
        myTasks: [],
        aiInsights: [
            "Based on recent 'Near Miss' reports, there's a 78% probability of a minor incident in the warehouse. Consider a toolbox talk on situational awareness.",
            "High temperatures are forecasted for next week. Ensure hydration stations are stocked and remind teams about heat stress symptoms.",
            "A spike in 'Incorrect PPE' observations on Assembly Line 3 has been noted. A targeted audit is recommended.",
            "Vibration data from Pump-07B is anomalous. Schedule a predictive maintenance check to prevent potential failure."
        ]
    };

    // --- DOM Element Cache ---
    const dom = {
        appRoot: document.getElementById('app-root'),
        toast: document.getElementById('toast-notification'),
        fab: {
            btn: document.getElementById('fab-main-btn'),
            overlay: document.getElementById('fab-modal-overlay'),
            sheet: document.getElementById('fab-action-sheet'),
            list: document.getElementById('fab-action-list'),
        },
        containers: {
            featuredModules: document.getElementById('featured-modules-container'),
            allModules: document.getElementById('all-modules-container'),
            myTasks: document.getElementById('my-tasks-container'),
            imList: document.getElementById('im-list-container'),
            imDetail: document.getElementById('incident-detail-content'),
            dashboardTabs: document.getElementById('dashboard-tabs'),
            dashboardContent: document.getElementById('dashboard-content'),
            aiInsight: document.getElementById('ai-insight-card'),
        },
        forms: {
            url: document.getElementById('url-form'),
            login: document.getElementById('login-form'),
            incident: document.getElementById('im-form'),
        },
        inputs: {
            captcha: document.getElementById('captcha-input'),
            imPlant: document.getElementById('im-plant'),
            imDepartment: document.getElementById('im-department'),
            imFileUpload: document.getElementById('im-file-upload'),
            imFileList: document.getElementById('im-file-list'),
            moduleSearch: document.getElementById('module-search'),
        },
        buttons: {
            logout: document.getElementById('logout-btn'),
            getLocation: document.getElementById('im-get-location-btn'),
        }
    };

    // --- Mock API Layer ---
    const api = {
        _simulateDelay: (ms = 500) => new Promise(res => setTimeout(res, ms)),
        getInitialData: async () => {
            await api._simulateDelay();
            return {
                allModules: [
                    { name: "Incidents", target: "incidents-screen", icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-red-500"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>', color: 'bg-red-100' },
                    { name: "Work Permits", target: "wip-screen", icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line></svg>', color: 'bg-blue-100' },
                    { name: "Audits", target: "wip-screen", icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-green-500"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>', color: 'bg-green-100' },
                    { name: "Contractors", target: "wip-screen", icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-yellow-500"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>', color: 'bg-yellow-100' },
                    { name: "Chemicals", target: "wip-screen", icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-purple-500"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>', color: 'bg-purple-100' },
                    { name: "Compliance", target: "wip-screen", icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-pink-500"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>', color: 'bg-pink-100' },
                    { name: "Waste", target: "wip-screen", icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-cyan-500"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>', color: 'bg-cyan-100' },
                    { name: "Sustainability", target: "wip-screen", icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-lime-500"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z"></path></svg>', color: 'bg-lime-100' }
                ],
                plants: ["Main Facility", "West Wing", "Logistics Hub", "East Wing"],
                departments: ["Logistics", "Maintenance", "Health & Safety", "Operations"],
                incidents: [
                    { id: 1, title: "Minor Slip and Fall", status: "Open", location: "Warehouse A", severity: "Low", date: "2 Aug 2025", description: "An employee slipped on a wet patch near the east entrance of Warehouse Section A. No major injuries reported.", plant: "Main Facility", department: "Logistics", files: [] },
                    { id: 2, title: "Forklift Near Miss", status: "In Progress", location: "Dock 3", severity: "Medium", date: "1 Aug 2025", description: "A forklift operator narrowly avoided a collision with a staff member who was not wearing high-visibility clothing.", plant: "Logistics Hub", department: "Logistics", files: ["near_miss_cctv.mp4"] },
                    { id: 3, title: "Chemical Spill", status: "In Progress", location: "Lab 2", severity: "High", date: "29 Jul 2025", description: "A 5-liter container of hydrochloric acid was knocked over, causing a spill. The area was evacuated and cleaned by the hazmat team.", plant: "West Wing", department: "Health & Safety", files: ["spill_report.pdf", "cleanup_photo.jpg"] },
                    { id: 4, title: "Incorrect PPE Usage", status: "Closed", location: "Assembly Line 1", severity: "Low", date: "25 Jul 2025", description: "An employee was observed not wearing safety glasses in a designated area. A toolbox talk was conducted.", plant: "Main Facility", department: "Operations", files: [] },
                ],
                myTasks: [
                    { title: "Review CAPA for INC-002", due: "Tomorrow", severity: "High" },
                    { title: "Approve Hot Work Permit #HW-451", due: "10 Aug 2025", severity: "Medium" },
                    { title: "Conduct monthly safety walk", due: "15 Aug 2025", severity: "Low" }
                ]
            }
        },
        submitIncident: async (incidentData) => {
            await api._simulateDelay(800);
            const newIncident = {
                id: Date.now(),
                ...incidentData,
                status: 'Open',
                severity: 'Medium', // Default severity
                date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
            };
            state.incidents.unshift(newIncident);
            return newIncident;
        }
    };
    
    // --- Utilities ---
    const utils = {
        showToast: (message, duration = 3000) => {
            dom.toast.textContent = message;
            dom.toast.classList.add('show');
            setTimeout(() => {
                dom.toast.classList.remove('show');
            }, duration);
        },
        generateCaptcha: () => {
            state.captchaText = Math.random().toString(36).substring(2, 8).toUpperCase();
            document.getElementById('captcha').textContent = state.captchaText;
            dom.inputs.captcha.value = '';
        },
        hapticFeedback: () => {
            if (navigator.vibrate) {
                navigator.vibrate(10);
            }
        },
        setButtonLoading: (button, isLoading) => {
            if (isLoading) {
                button.dataset.originalText = button.innerHTML;
                button.innerHTML = '<span class="btn-loader"></span>';
                button.disabled = true;
            } else {
                button.innerHTML = button.dataset.originalText;
                button.disabled = false;
            }
        }
    };

    // --- Navigation Logic ---
    const navigation = {
        showScreen: (screenId, options = {}) => {
            const { isBack = false, incidentId = null, moduleName = '', reportType = '' } = options;
            const newScreen = document.getElementById(screenId);
            if (!newScreen) return;

            if (!isBack && screenId !== state.navStack[state.navStack.length - 1]) {
                state.navStack.push(screenId);
            }
            
            if (screenId === 'report-screen') {
                document.getElementById('report-screen-title').textContent = `Report New ${reportType}`;
            }
            if (screenId === 'wip-screen') {
                document.getElementById('wip-title').textContent = moduleName;
                document.getElementById('wip-heading').textContent = `${moduleName} module is under construction`;
            }
            if (screenId === 'incident-detail-screen' && incidentId) {
                render.incidentDetail(incidentId);
            }

            document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
            newScreen.classList.add('active');
            navigation.updateNavActiveState();
        },
        goBack: () => {
            if (state.navStack.length > 1) {
                state.navStack.pop();
                const lastScreenId = state.navStack[state.navStack.length - 1];
                navigation.showScreen(lastScreenId, { isBack: true });
            }
        },
        updateNavActiveState: () => {
            const currentScreenId = state.navStack[state.navStack.length - 1];
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.target === currentScreenId);
            });
        }
    };

    // --- Rendering Logic ---
    const render = {
        all: () => {
            render.modules();
            render.tasks();
            render.aiInsight();
            render.populateSelects();
            render.incidentList();
            render.dashboard();
        },
        aiInsight: () => {
            const insight = state.aiInsights[Math.floor(Math.random() * state.aiInsights.length)];
            dom.containers.aiInsight.innerHTML = `
                <div class="flex items-center gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="opacity-80"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
                    <h2 class="font-bold text-lg">AI Safety Insight</h2>
                </div>
                <p class="mt-3 text-sm opacity-90">${insight}</p>
            `;
        },
        modules: (filter = '') => {
            const filteredModules = state.allModules.filter(m => m.name.toLowerCase().includes(filter.toLowerCase()));

            dom.containers.featuredModules.innerHTML = state.allModules.slice(0, 4).map(module => `
                <button class="nav-action p-3 bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow" data-target="${module.target}" data-module-name="${module.name}" aria-label="${module.name}">
                    <div class="w-12 h-12 flex items-center justify-center rounded-full ${module.color} mx-auto">${module.icon}</div>
                    <span class="text-xs font-medium text-slate-600 mt-2 block">${module.name}</span>
                </button>
            `).join('');
            
            dom.containers.allModules.innerHTML = filteredModules.map(module => `
                <button class="nav-action bg-white p-4 rounded-xl shadow-md text-center flex flex-col items-center justify-center gap-3 hover:shadow-lg hover:-translate-y-0.5 transition-all active:scale-95" data-target="${module.target}" data-module-name="${module.name}">
                    <div class="w-14 h-14 flex items-center justify-center rounded-full ${module.color}">${module.icon}</div>
                    <span class="font-semibold text-slate-800">${module.name}</span>
                </button>
            `).join('');
        },
        tasks: () => {
            const container = dom.containers.myTasks;
            document.getElementById('my-tasks-header').textContent = `My Tasks (${state.myTasks.length})`;

            if (state.myTasks.length === 0) {
                container.innerHTML = `<div class="text-center text-slate-500 p-8 bg-white rounded-2xl">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mx-auto text-green-500 mb-2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    <p class="font-semibold">All tasks completed!</p>
                    <p class="text-sm">Great job staying on top of your work.</p>
                </div>`;
                return;
            }
            const severityStyles = { High: 'bg-red-100', Medium: 'bg-blue-100', Low: 'bg-yellow-100' };
            const iconStyles = { High: 'text-red-500', Medium: 'text-blue-500', Low: 'text-yellow-500'};
            container.innerHTML = state.myTasks.map(task => `
                <div class="bg-white p-4 rounded-2xl shadow-sm flex items-center gap-4">
                    <div class="w-10 h-10 flex-shrink-0 ${severityStyles[task.severity]} rounded-full flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${iconStyles[task.severity]}"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    </div>
                    <div>
                        <p class="font-semibold text-sm">${task.title}</p>
                        <p class="text-xs ${task.due === 'Tomorrow' ? 'text-red-500 font-medium' : 'text-slate-500'}">Due: ${task.due}</p>
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ml-auto text-slate-400"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </div>
            `).join('');
        },
        populateSelects: () => {
            dom.inputs.imPlant.innerHTML = '<option value="">Select Plant</option>' + state.plants.map(p => `<option value="${p}">${p}</option>`).join('');
            dom.inputs.imDepartment.innerHTML = '<option value="">Select Dept</option>' + state.departments.map(d => `<option value="${d}">${d}</option>`).join('');
        },
        incidentList: () => {
            const severityStyles = { High: 'bg-red-500', Medium: 'bg-yellow-400', Low: 'bg-green-500' };
            const filteredIncidents = state.incidents.filter(inc => inc.status === state.currentIncidentFilter);
            
            if (filteredIncidents.length === 0) {
                 dom.containers.imList.innerHTML = `<div class="text-center text-slate-500 pt-16 flex-grow flex flex-col justify-center items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="mx-auto text-slate-400 mb-4"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    <p class="font-semibold">All Clear!</p>
                    <p class="text-sm">No incidents with "${state.currentIncidentFilter}" status.</p>
                </div>`;
            } else {
                 dom.containers.imList.innerHTML = filteredIncidents.map(incident => `
                    <button class="im-card w-full text-left bg-white p-4 rounded-2xl shadow-sm flex items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors" data-id="${incident.id}">
                        <div class="w-1.5 h-12 rounded-full ${severityStyles[incident.severity]}"></div>
                        <div>
                            <h3 class="font-bold text-slate-800">${incident.title}</h3>
                            <p class="text-sm text-slate-500">${incident.location} &bull; ${incident.date}</p>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ml-auto text-slate-400"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                `).join('');
            }
        },
        incidentDetail: (id) => {
            const incident = state.incidents.find(i => i.id === id);
            if (!incident) {
                dom.containers.imDetail.innerHTML = `<p>Incident not found.</p>`;
                return;
            }
            const severityStyles = { High: 'bg-red-100 text-red-700', Medium: 'bg-yellow-100 text-yellow-700', Low: 'bg-green-100 text-green-700' };
            dom.containers.imDetail.innerHTML = `
                <div class="bg-white p-5 rounded-2xl shadow-sm">
                    <div class="flex justify-between items-start mb-4">
                        <h2 class="text-xl font-bold text-slate-800">${incident.title}</h2>
                        <span class="px-3 py-1 text-xs font-bold rounded-full ${severityStyles[incident.severity]}">${incident.severity}</span>
                    </div>
                    <div class="grid grid-cols-2 gap-4 text-sm text-slate-600">
                        <div><strong class="block text-slate-800">Date</strong>${incident.date}</div>
                        <div><strong class="block text-slate-800">Status</strong>${incident.status}</div>
                        <div><strong class="block text-slate-800">Plant</strong>${incident.plant}</div>
                        <div><strong class="block text-slate-800">Department</strong>${incident.department}</div>
                    </div>
                    <div class="mt-4 text-sm text-slate-600">
                        <strong class="block text-slate-800">Location</strong>
                        <p>${incident.location}</p>
                    </div>
                </div>
                <div class="bg-white p-5 rounded-2xl shadow-sm">
                    <h3 class="font-bold text-slate-800 mb-2">Description</h3>
                    <p class="text-sm text-slate-600">${incident.description}</p>
                </div>
                ${incident.files.length > 0 ? `
                <div class="bg-white p-5 rounded-2xl shadow-sm">
                    <h3 class="font-bold text-slate-800 mb-3">Attached Files</h3>
                    <div class="space-y-2">
                    ${incident.files.map(file => `
                        <div class="flex items-center gap-3 bg-slate-100 p-2 rounded-lg text-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-500 flex-shrink-0"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                            <span class="font-medium text-slate-700 flex-grow truncate">${file}</span>
                        </div>
                    `).join('')}
                    </div>
                </div>` : ''}
            `;
        },
        dashboard: () => {
            Object.values(state.chartInstances).forEach(chart => chart.destroy());
            state.chartInstances = {};
            
            const dashboard = App.dashboards.find(d => d.name === state.currentDashboardTab);
            if (!dashboard || dashboard.charts.length === 0) {
                dom.containers.dashboardContent.innerHTML = `<div class="text-center text-slate-500 py-16"><svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="mx-auto text-slate-400 mb-4"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg><p class="font-semibold">Coming Soon</p><p class="text-sm">Dashboard for ${state.currentDashboardTab} is not yet available.</p></div>`;
                return;
            }
            dom.containers.dashboardContent.innerHTML = dashboard.charts.map(c => `<div class="bg-white p-4 rounded-2xl shadow-sm"><div class="h-64"><canvas id="${c}"></canvas></div></div>`).join('');
            
            App.createCharts();
        }
    };

    // --- Main Application Logic & Event Handlers ---
    const App = {
        init: async () => {
            App.setupEventListeners();
            navigation.showScreen('url-screen', { isBack: true });
        },
        
        initializeApp: async (loginButton) => {
            utils.setButtonLoading(loginButton, true);
            try {
                const data = await api.getInitialData();
                Object.assign(state, data);
                
                dom.appRoot.classList.add('is-logged-in');
                state.navStack = [];
                navigation.showScreen('home-screen');

                render.all();
                App.setupFab();
                App.setupDashboardTabs();
            } catch (error) {
                utils.showToast('Failed to load initial data.');
            } finally {
                utils.setButtonLoading(loginButton, false);
            }
        },

        setupEventListeners: () => {
            // Global click handler for delegated events
            dom.appRoot.addEventListener('click', (e) => {
                const navAction = e.target.closest('.nav-action');
                const navBtn = e.target.closest('.nav-btn');
                const imStatusTab = e.target.closest('.im-status-tab');
                const imCard = e.target.closest('.im-card');

                if (navAction) {
                    e.preventDefault();
                    utils.hapticFeedback();
                    const { target, action, moduleName } = navAction.dataset;
                    if (action === 'back') navigation.goBack();
                    else if (target) navigation.showScreen(target, { moduleName });
                } else if (navBtn) {
                    utils.hapticFeedback();
                    const target = navBtn.dataset.target;
                    if (target && target !== state.navStack[state.navStack.length - 1]) {
                        state.navStack = ['home-screen']; 
                        if (target !== 'home-screen') state.navStack.push(target);
                        navigation.showScreen(target, { isBack: true });
                    }
                } else if (imStatusTab) {
                    App.setIncidentFilter(imStatusTab.dataset.status);
                } else if (imCard) {
                    const incidentId = parseInt(imCard.dataset.id, 10);
                    navigation.showScreen('incident-detail-screen', { incidentId });
                }
            });

            dom.forms.url.addEventListener('submit', (e) => {
                e.preventDefault();
                utils.hapticFeedback();
                navigation.showScreen('login-screen');
                utils.generateCaptcha();
            });

            dom.forms.login.addEventListener('submit', (e) => {
                e.preventDefault();
                utils.hapticFeedback();
                const loginError = document.getElementById('login-error');
                if (dom.inputs.captcha.value.toUpperCase() !== state.captchaText) {
                    loginError.textContent = 'Invalid CAPTCHA. Please try again.';
                    utils.generateCaptcha();
                    return;
                }
                loginError.textContent = '';
                App.initializeApp(e.submitter);
            });

            dom.buttons.logout.addEventListener('click', () => {
                utils.hapticFeedback();
                dom.appRoot.classList.remove('is-logged-in');
                state.navStack = [];
                navigation.showScreen('url-screen', { isBack: true });
                Object.values(state.chartInstances).forEach(chart => chart.destroy());
            });

            dom.forms.incident.addEventListener('submit', App.handleIncidentSubmit);
            dom.inputs.imFileUpload.addEventListener('change', App.handleFileUpload);
            dom.buttons.getLocation.addEventListener('click', App.handleGetLocation);
            dom.inputs.moduleSearch.addEventListener('input', (e) => render.modules(e.target.value));
        },

        setupFab: () => {
            const actions = [
                { name: 'Report Incident', target: 'report-screen', reportType: 'Incident', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>' },
                { name: 'Report Near Miss', target: 'report-screen', reportType: 'Near Miss', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l4.5-6a1 1 0 0 1 1.56 0l4.5 6A1 1 0 0 1 13 14H4z"></path><path d="M17.1 9.42 20.4 14"></path><path d="m21 15-3.3-4.58"></path><path d="M3 20h18"></path></svg>' },
                { name: 'Log Observation', target: 'report-screen', reportType: 'Observation', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>' },
                { name: 'Create Work Permit', target: 'wip-screen', moduleName: 'Work Permits', icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line></svg>' }
            ];

            dom.fab.list.innerHTML = actions.map(action => `
                <button class="w-full flex items-center gap-4 text-left p-4 bg-white rounded-xl shadow-sm hover:bg-slate-50 fab-action" data-target="${action.target}" data-report-type="${action.reportType || ''}" data-module-name="${action.moduleName || ''}">
                    <div class="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-lg text-indigo-600">${action.icon}</div>
                    <span class="font-semibold text-slate-700">${action.name}</span>
                </button>
            `).join('');

            const toggleFabMenu = (show) => {
                utils.hapticFeedback();
                state.isFabMenuOpen = show;
                dom.fab.overlay.classList.toggle('active', show);
                dom.fab.sheet.classList.toggle('active', show);
            };

            dom.fab.btn.addEventListener('click', () => toggleFabMenu(!state.isFabMenuOpen));
            dom.fab.overlay.addEventListener('click', () => toggleFabMenu(false));
            
            dom.fab.list.addEventListener('click', (e) => {
                const actionBtn = e.target.closest('.fab-action');
                if (actionBtn) {
                    toggleFabMenu(false);
                    const { target, reportType, moduleName } = actionBtn.dataset;
                    setTimeout(() => {
                        navigation.showScreen(target, { reportType, moduleName });
                    }, 300);
                }
            });
        },

        setIncidentFilter: (status) => {
            state.currentIncidentFilter = status;
            document.querySelectorAll('.im-status-tab').forEach(t => {
                const isActive = t.dataset.status === status;
                t.classList.toggle('bg-white', isActive);
                t.classList.toggle('text-indigo-600', isActive);
                t.classList.toggle('shadow', isActive);
                t.classList.toggle('text-slate-500', !isActive);
                t.setAttribute('aria-selected', isActive);
            });
            render.incidentList();
        },

        handleIncidentSubmit: async (e) => {
            e.preventDefault();
            utils.hapticFeedback();
            const submitBtn = e.submitter;
            utils.setButtonLoading(submitBtn, true);

            const formData = new FormData(dom.forms.incident);
            const incidentData = {
                title: formData.get('title'),
                location: formData.get('location'),
                plant: formData.get('plant'),
                department: formData.get('department'),
                description: formData.get('description'),
                files: Array.from(dom.inputs.imFileUpload.files).map(f => f.name)
            };
            
            try {
                await api.submitIncident(incidentData);
                dom.forms.incident.reset();
                dom.inputs.imFileList.innerHTML = '';
                utils.showToast('Incident reported successfully!');
                navigation.goBack();
                App.setIncidentFilter('Open');
            } catch (error) {
                utils.showToast('Failed to submit report.');
            } finally {
                utils.setButtonLoading(submitBtn, false);
            }
        },

        handleFileUpload: () => {
            dom.inputs.imFileList.innerHTML = Array.from(dom.inputs.imFileUpload.files).map(f => `
                <div class="flex items-center gap-3 bg-slate-100 p-2 rounded-lg text-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-500"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                    <span class="font-medium text-slate-700 flex-grow truncate">${f.name}</span>
                    <span class="text-slate-500 text-xs">${(f.size / 1024).toFixed(1)} KB</span>
                </div>`).join('');
        },

        handleGetLocation: (e) => {
            const btn = e.currentTarget;
            utils.hapticFeedback();
            utils.setButtonLoading(btn, true);
            
            if (!navigator.geolocation) {
                utils.showToast('Geolocation is not supported by your browser.');
                utils.setButtonLoading(btn, false);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                pos => {
                    document.getElementById('im-location').value = `GPS: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
                    utils.setButtonLoading(btn, false);
                    utils.showToast('Location captured!');
                },
                () => { 
                    utils.showToast('Could not get location. Please enable permissions.'); 
                    utils.setButtonLoading(btn, false);
                }
            );
        },
        
        dashboards: [
            { name: 'Incidents', charts: ['incident-category-chart', 'severity-distribution-chart', 'monthly-incidents-chart'] },
            { name: 'Audits', charts: ['audit-score-chart'] },
            { name: 'Permits', charts: ['permit-status-chart'] },
            { name: 'Chemicals', charts: [] },
            { name: 'Compliance', charts: [] },
        ],

        setupDashboardTabs: () => {
            dom.containers.dashboardTabs.innerHTML = App.dashboards.map(d => `<button class="dashboard-tab whitespace-nowrap px-4 py-2 text-sm font-semibold rounded-full transition-colors" data-dashboard="${d.name}">${d.name}</button>`).join('');
            
            dom.containers.dashboardTabs.addEventListener('click', (e) => {
                const tab = e.target.closest('.dashboard-tab');
                if (tab) {
                    state.currentDashboardTab = tab.dataset.dashboard;
                    render.dashboard();
                    App.updateDashboardTabs();
                }
            });
            App.updateDashboardTabs();
        },

        updateDashboardTabs: () => {
             document.querySelectorAll('.dashboard-tab').forEach(t => {
                const isActive = t.dataset.dashboard === state.currentDashboardTab;
                t.classList.toggle('bg-indigo-600', isActive);
                t.classList.toggle('text-white', isActive);
                t.classList.toggle('bg-white', !isActive);
                t.classList.toggle('text-slate-600', !isActive);
                t.classList.toggle('shadow-sm', !isActive);
            });
        },

        createCharts: () => {
            const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 20, font: { size: 12 } } } }, layout: { padding: { top: 10 } } };
            const { currentDashboardTab, chartInstances } = state;

            if (currentDashboardTab === 'Incidents') {
                chartInstances['incident-category-chart'] = new Chart(document.getElementById('incident-category-chart'), { type: 'doughnut', data: { labels: ['Near Miss', 'Fall', 'Equipment'], datasets: [{ data: [32, 21, 19], backgroundColor: ['#3b82f6', '#f97316', '#ef4444'], borderWidth: 0 }] }, options: {...chartOptions, plugins: {...chartOptions.plugins, title: { display: true, text: 'Incidents by Category' }}} });
                chartInstances['severity-distribution-chart'] = new Chart(document.getElementById('severity-distribution-chart'), { type: 'bar', data: { labels: ['High', 'Medium', 'Low'], datasets: [{ data: [8, 24, 40], backgroundColor: ['#ef4444', '#f59e0b', '#22c55e'] }] }, options: {...chartOptions, indexAxis: 'y', plugins: { legend: { display: false }, title: { display: true, text: 'Severity Distribution' } } } });
                chartInstances['monthly-incidents-chart'] = new Chart(document.getElementById('monthly-incidents-chart'), { type: 'line', data: { labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug'], datasets: [{ label: 'Incidents', data: [12, 19, 11, 17, 9], backgroundColor: 'rgba(79, 70, 229, 0.1)', borderColor: '#4f46e5', tension: 0.4, fill: true }] }, options: {...chartOptions, plugins: { legend: { display: false }, title: { display: true, text: 'Monthly Incident Trend' } } } });
            } else if (currentDashboardTab === 'Permits') {
                chartInstances['permit-status-chart'] = new Chart(document.getElementById('permit-status-chart'), { type: 'bar', data: { labels: ['Hot Work', 'Confined Space', 'Height'], datasets: [{ label: 'Active', data: [5, 8, 12], backgroundColor: '#3b82f6' }, { label: 'Expired', data: [2, 3, 5], backgroundColor: '#9ca3af' }] }, options: {...chartOptions, scales: { x: { stacked: true }, y: { stacked: true } }, plugins: {...chartOptions.plugins, title: { display: true, text: 'Work Permit Status' }}} });
            } else if (currentDashboardTab === 'Audits') {
                chartInstances['audit-score-chart'] = new Chart(document.getElementById('audit-score-chart'), { type: 'line', data: { labels: ['Q1', 'Q2', 'Q3', 'Q4'], datasets: [{ label: 'Avg. Score', data: [82, 85, 91, 88], backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: '#22c55e', tension: 0.4, fill: true }] }, options: {...chartOptions, plugins: { legend: { display: false }, title: { display: true, text: 'Quarterly Audit Scores (%)' } } } });
            }
        }
    };

    // --- Start the application ---
    App.init();
});
