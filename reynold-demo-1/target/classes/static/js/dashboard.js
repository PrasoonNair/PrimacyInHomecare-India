/**
 * Reynold Demo 1 - Dashboard JavaScript
 * General Manager Dashboard functionality
 */

// Global variables
let dashboardData = {};
let refreshInterval = null;
const API_BASE = '/api/gm';

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupAutoRefresh();
});

/**
 * Initialize the dashboard
 */
function initializeDashboard() {
    console.log('Initializing Reynold Demo 1 Dashboard...');
    
    // Load initial data
    loadDashboardData();
    
    // Setup event listeners
    setupEventListeners();
    
    // Setup navigation highlighting
    highlightActiveNavigation();
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Refresh button
    const refreshBtn = document.querySelector('[onclick="refreshDashboard()"]');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshDashboard);
    }
    
    // Sidebar navigation
    const navLinks = document.querySelectorAll('.sidebar .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            this.classList.add('active');
        });
    });
    
    // Handle window resize
    window.addEventListener('resize', handleResize);
}

/**
 * Load dashboard data
 */
async function loadDashboardData() {
    try {
        showLoadingState();
        
        // Load main dashboard statistics
        const stats = await fetchWithErrorHandling(`${API_BASE}/dashboard/statistics`);
        if (stats) {
            dashboardData.statistics = stats;
            updateDashboardStats(stats);
        }
        
        // Load system health
        const health = await fetchWithErrorHandling(`${API_BASE}/health`);
        if (health) {
            dashboardData.health = health;
            updateSystemHealth(health);
        }
        
        hideLoadingState();
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showErrorMessage('Failed to load dashboard data');
        hideLoadingState();
    }
}

/**
 * Update dashboard statistics
 */
function updateDashboardStats(stats) {
    const elements = {
        totalUsers: document.getElementById('totalUsers'),
        totalClients: document.getElementById('totalClients'),
        activeReferrals: document.getElementById('activeReferrals'),
        criticalAlerts: document.getElementById('criticalAlerts'),
        quickTotalUsers: document.getElementById('quickTotalUsers'),
        quickActiveUsers: document.getElementById('quickActiveUsers')
    };
    
    // Update main stats
    if (elements.totalUsers) {
        elements.totalUsers.textContent = formatNumber(stats.totalUsers || 0);
    }
    if (elements.totalClients) {
        elements.totalClients.textContent = formatNumber(stats.totalClients || 0);
    }
    if (elements.activeReferrals) {
        elements.activeReferrals.textContent = formatNumber(stats.activeReferrals || 0);
    }
    if (elements.criticalAlerts) {
        elements.criticalAlerts.textContent = formatNumber(stats.highRiskClients || 0);
    }
    
    // Update quick stats
    if (elements.quickTotalUsers) {
        elements.quickTotalUsers.textContent = formatNumber(stats.totalUsers || 0);
    }
    if (elements.quickActiveUsers) {
        elements.quickActiveUsers.textContent = formatNumber(stats.totalUsers || 0);
    }
    
    // Update last updated time
    const lastUpdateElement = document.getElementById('quickLastUpdate');
    if (lastUpdateElement) {
        lastUpdateElement.textContent = new Date().toLocaleTimeString();
    }
}

/**
 * Update system health display
 */
function updateSystemHealth(health) {
    const healthContainer = document.getElementById('systemHealthContainer');
    const quickHealthElement = document.getElementById('quickSystemHealth');
    
    if (healthContainer) {
        let healthHtml = '';
        
        if (health.status) {
            const statusClass = health.status === 'UP' ? 'health-healthy' : 'health-critical';
            healthHtml += `
                <div class="d-flex align-items-center mb-2">
                    <span class="health-indicator ${statusClass}"></span>
                    <span>Overall System</span>
                    <span class="ms-auto badge ${health.status === 'UP' ? 'bg-success' : 'bg-danger'}">${health.status}</span>
                </div>
            `;
        }
        
        healthContainer.innerHTML = healthHtml || '<p class="text-muted">Health data unavailable</p>';
    }
    
    if (quickHealthElement) {
        quickHealthElement.textContent = health.status || 'Unknown';
    }
}

/**
 * Load users data
 */
async function loadUsers() {
    updateDetailContent('Loading user management...', true);
    
    try {
        const response = await fetchWithErrorHandling('/api/users');
        if (response && response.users) {
            const users = response.users;
            
            let html = `
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6>User Management</h6>
                    <span class="badge bg-primary">${users.length} users</span>
                </div>
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Last Login</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            users.forEach(user => {
                const statusBadge = user.status === 'active' ? 'bg-success' : 'bg-secondary';
                const lastLogin = user.lastLogin ? 
                    new Date(user.lastLogin).toLocaleDateString() : 'Never';
                
                html += `
                    <tr>
                        <td class="fw-medium">${escapeHtml(user.firstName || '')} ${escapeHtml(user.lastName || '')}</td>
                        <td>${escapeHtml(user.email || '')}</td>
                        <td><span class="badge bg-primary">${escapeHtml(user.role || '')}</span></td>
                        <td><span class="badge ${statusBadge}">${escapeHtml(user.status || '')}</span></td>
                        <td class="text-muted">${lastLogin}</td>
                    </tr>
                `;
            });
            
            html += '</tbody></table></div>';
            updateDetailContent(html);
        } else {
            updateDetailContent('<p class="text-muted">No user data available</p>');
        }
    } catch (error) {
        console.error('Error loading users:', error);
        updateDetailContent('<div class="alert alert-danger">Error loading users: ' + error.message + '</div>');
    }
}

/**
 * Load performance metrics
 */
async function loadPerformanceMetrics() {
    updateDetailContent('Loading performance metrics...', true);
    
    try {
        const metrics = await fetchWithErrorHandling(`${API_BASE}/performance/metrics`);
        if (metrics) {
            let html = `
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6>Performance Metrics</h6>
                    <small class="text-muted">Real-time data</small>
                </div>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <div class="card">
                            <div class="card-body">
                                <h6 class="card-title text-primary">SLA Compliance</h6>
                                <p class="mb-1">Referral SLA: <strong>${metrics.referralSLA?.actual || 'N/A'}%</strong></p>
                                <p class="mb-0">Assessment SLA: <strong>${metrics.assessmentSLA?.actual || 'N/A'}%</strong></p>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 mb-3">
                        <div class="card">
                            <div class="card-body">
                                <h6 class="card-title text-success">Quality Metrics</h6>
                                <p class="mb-1">Client Satisfaction: <strong>${metrics.clientSatisfaction || 'N/A'}</strong></p>
                                <p class="mb-0">Care Quality: <strong>${metrics.careQuality || 'N/A'}</strong></p>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="card mt-3">
                    <div class="card-body">
                        <h6 class="card-title">Processing Efficiency</h6>
                        <p class="mb-1">Average Processing Time: <strong>${metrics.avgProcessingTime || 'N/A'} hours</strong></p>
                        <div class="mt-2">
                            <small class="text-muted">Bottleneck Areas:</small>
                            <ul class="list-unstyled ms-2 mt-1">
            `;
            
            if (metrics.bottleneckAreas && Array.isArray(metrics.bottleneckAreas)) {
                metrics.bottleneckAreas.forEach(area => {
                    html += `<li class="text-warning"><i class="bi bi-exclamation-triangle me-1"></i>${escapeHtml(area)}</li>`;
                });
            }
            
            html += `
                            </ul>
                        </div>
                    </div>
                </div>
            `;
            
            updateDetailContent(html);
        }
    } catch (error) {
        console.error('Error loading performance metrics:', error);
        updateDetailContent('<div class="alert alert-danger">Error loading performance metrics: ' + error.message + '</div>');
    }
}

/**
 * Load resource metrics
 */
async function loadResourceMetrics() {
    updateDetailContent('Loading resource metrics...', true);
    
    try {
        const metrics = await fetchWithErrorHandling(`${API_BASE}/resources/metrics`);
        if (metrics) {
            let html = `
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6>Resource Metrics</h6>
                    <small class="text-muted">Current utilization</small>
                </div>
                <div class="row">
                    <div class="col-md-6 mb-3">
                        <div class="card">
                            <div class="card-body">
                                <h6 class="card-title text-info">Staff Utilization</h6>
            `;
            
            if (metrics.staffUtilization) {
                for (const [role, utilization] of Object.entries(metrics.staffUtilization)) {
                    const progressClass = utilization > 90 ? 'bg-danger' : utilization > 75 ? 'bg-warning' : 'bg-success';
                    html += `
                        <div class="mb-2">
                            <div class="d-flex justify-content-between">
                                <small class="text-capitalize">${escapeHtml(role)}</small>
                                <small><strong>${utilization}%</strong></small>
                            </div>
                            <div class="progress" style="height: 6px;">
                                <div class="progress-bar ${progressClass}" style="width: ${utilization}%"></div>
                            </div>
                        </div>
                    `;
                }
            }
            
            html += `
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 mb-3">
                        <div class="card">
                            <div class="card-body">
                                <h6 class="card-title text-warning">Capacity Usage</h6>
                                <p class="mb-1">Current: <strong>${metrics.capacityUsage?.current || 'N/A'}%</strong></p>
                                <p class="mb-1">Projected: <strong>${metrics.capacityUsage?.projected || 'N/A'}%</strong></p>
                                <p class="mb-0">Maximum: <strong>${metrics.capacityUsage?.maximum || 'N/A'}%</strong></p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // Add forecasting section if available
            if (metrics.projectedDemand) {
                html += `
                    <div class="card mt-3">
                        <div class="card-body">
                            <h6 class="card-title">Demand Forecasting</h6>
                            <div class="row">
                                <div class="col-md-4">
                                    <p class="mb-1">Next Month: <strong>+${((metrics.projectedDemand.nextMonth - 1) * 100).toFixed(1)}%</strong></p>
                                </div>
                                <div class="col-md-4">
                                    <p class="mb-1">Next Quarter: <strong>+${((metrics.projectedDemand.nextQuarter - 1) * 100).toFixed(1)}%</strong></p>
                                </div>
                                <div class="col-md-4">
                                    <p class="mb-1">Confidence: <strong>${(metrics.projectedDemand.confidence * 100).toFixed(1)}%</strong></p>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
            
            updateDetailContent(html);
        }
    } catch (error) {
        console.error('Error loading resource metrics:', error);
        updateDetailContent('<div class="alert alert-danger">Error loading resource metrics: ' + error.message + '</div>');
    }
}

/**
 * Load critical alerts
 */
async function loadCriticalAlerts() {
    try {
        const alerts = await fetchWithErrorHandling(`${API_BASE}/alerts/critical`);
        const container = document.getElementById('alertsContainer');
        
        if (container) {
            if (!alerts || alerts.length === 0) {
                container.innerHTML = '<p class="text-success"><i class="bi bi-check-circle me-2"></i>No critical alerts</p>';
                return;
            }
            
            let alertsHtml = '';
            alerts.slice(0, 5).forEach(alert => {
                const alertClass = alert.severity === 'CRITICAL' ? 'alert-danger' : 'alert-warning';
                alertsHtml += `
                    <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
                        <strong>${escapeHtml(alert.type)}:</strong> ${escapeHtml(alert.message)}
                        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                    </div>
                `;
            });
            
            container.innerHTML = alertsHtml;
        }
        
        // Also update detailed view if showing alerts
        updateDetailContent('Loading critical alerts...', true);
        setTimeout(() => {
            let html = `
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6>Critical Alerts</h6>
                    <span class="badge bg-danger">${alerts.length} alerts</span>
                </div>
            `;
            
            if (alerts.length === 0) {
                html += '<div class="alert alert-success"><i class="bi bi-check-circle me-2"></i>No critical alerts at this time</div>';
            } else {
                alerts.forEach(alert => {
                    const alertClass = alert.severity === 'CRITICAL' ? 'alert-danger' : 'alert-warning';
                    html += `
                        <div class="alert ${alertClass}">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <strong>${escapeHtml(alert.type)}</strong>
                                    <p class="mb-1">${escapeHtml(alert.message)}</p>
                                    ${alert.daysOverdue ? `<small class="text-muted">Days overdue: ${alert.daysOverdue}</small>` : ''}
                                </div>
                                <span class="badge bg-${alert.severity === 'CRITICAL' ? 'danger' : 'warning'}">${alert.severity}</span>
                            </div>
                        </div>
                    `;
                });
            }
            
            updateDetailContent(html);
        }, 500);
        
    } catch (error) {
        console.error('Error loading alerts:', error);
        const container = document.getElementById('alertsContainer');
        if (container) {
            container.innerHTML = '<p class="text-danger"><i class="bi bi-exclamation-triangle me-2"></i>Error loading alerts</p>';
        }
    }
}

/**
 * Load system health details
 */
async function loadSystemHealth() {
    updateDetailContent('Loading system health...', true);
    
    try {
        const health = await fetchWithErrorHandling(`${API_BASE}/health`);
        if (health) {
            let html = `
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6>System Health</h6>
                    <span class="badge bg-${health.status === 'UP' ? 'success' : 'danger'}">${health.status}</span>
                </div>
                <div class="card">
                    <div class="card-body">
                        <h6 class="card-title">Service Status</h6>
                        <div class="d-flex align-items-center mb-2">
                            <span class="health-indicator health-${health.status === 'UP' ? 'healthy' : 'critical'}"></span>
                            <span>General Manager API</span>
                            <span class="ms-auto badge bg-${health.status === 'UP' ? 'success' : 'danger'}">${health.status}</span>
                        </div>
                        <small class="text-muted">Last checked: ${health.timestamp || new Date().toLocaleString()}</small>
                    </div>
                </div>
            `;
            
            updateDetailContent(html);
        }
    } catch (error) {
        console.error('Error loading system health:', error);
        updateDetailContent('<div class="alert alert-danger">Error loading system health: ' + error.message + '</div>');
    }
}

/**
 * Update detail content area
 */
function updateDetailContent(content, isLoading = false) {
    const container = document.getElementById('detailContent');
    if (!container) return;
    
    if (isLoading) {
        container.innerHTML = `
            <div class="d-flex justify-content-center align-items-center py-5">
                <div class="loading-spinner me-2"></div>
                <span class="text-muted">${content}</span>
            </div>
        `;
    } else {
        container.innerHTML = content;
    }
}

/**
 * Show/hide loading states
 */
function showLoadingState() {
    const spinners = document.querySelectorAll('.loading-spinner');
    spinners.forEach(spinner => {
        spinner.style.display = 'inline-block';
    });
}

function hideLoadingState() {
    const spinners = document.querySelectorAll('.loading-spinner');
    spinners.forEach(spinner => {
        spinner.style.display = 'none';
    });
}

/**
 * Refresh dashboard
 */
async function refreshDashboard() {
    console.log('Refreshing dashboard...');
    await loadDashboardData();
    showSuccessMessage('Dashboard refreshed successfully');
}

/**
 * Setup auto refresh
 */
function setupAutoRefresh() {
    // Refresh every 5 minutes
    refreshInterval = setInterval(() => {
        loadDashboardData();
    }, 5 * 60 * 1000);
}

/**
 * Highlight active navigation
 */
function highlightActiveNavigation() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.sidebar .nav-link');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
}

/**
 * Handle window resize
 */
function handleResize() {
    // Add responsive handling if needed
    console.log('Window resized');
}

/**
 * Utility functions
 */
function formatNumber(num) {
    return new Intl.NumberFormat().format(num);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function fetchWithErrorHandling(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Fetch error for ${url}:`, error);
        throw error;
    }
}

function showSuccessMessage(message) {
    const toast = document.getElementById('successToast');
    const toastBody = document.getElementById('successToastBody');
    if (toast && toastBody) {
        toastBody.textContent = message;
        new bootstrap.Toast(toast).show();
    }
}

function showErrorMessage(message) {
    const toast = document.getElementById('errorToast');
    const toastBody = document.getElementById('errorToastBody');
    if (toast && toastBody) {
        toastBody.textContent = message;
        new bootstrap.Toast(toast).show();
    }
}

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
});

// Export functions for global access
window.loadUsers = loadUsers;
window.loadPerformanceMetrics = loadPerformanceMetrics;
window.loadResourceMetrics = loadResourceMetrics;
window.loadCriticalAlerts = loadCriticalAlerts;
window.loadSystemHealth = loadSystemHealth;
window.refreshDashboard = refreshDashboard;