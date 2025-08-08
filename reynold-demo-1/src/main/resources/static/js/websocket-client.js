/**
 * WebSocket client for real-time notifications in Reynold Demo 1.
 * Handles connection, message processing, and UI updates.
 */

class WebSocketClient {
    constructor() {
        this.stompClient = null;
        this.connected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectInterval = 5000; // 5 seconds
        this.notificationQueue = [];
        this.subscriptions = [];
        
        this.init();
    }

    /**
     * Initialize WebSocket connection.
     */
    init() {
        try {
            // Use SockJS for better browser compatibility
            const socket = new SockJS('/ws');
            this.stompClient = Stomp.over(socket);
            
            // Disable console logging for production
            this.stompClient.debug = null;
            
            this.connect();
        } catch (error) {
            console.error('WebSocket initialization failed:', error);
            this.scheduleReconnect();
        }
    }

    /**
     * Establish WebSocket connection.
     */
    connect() {
        const headers = {};
        
        this.stompClient.connect(headers, 
            (frame) => this.onConnected(frame),
            (error) => this.onError(error)
        );
    }

    /**
     * Handle successful connection.
     */
    onConnected(frame) {
        console.log('WebSocket connected:', frame);
        this.connected = true;
        this.reconnectAttempts = 0;
        
        // Subscribe to channels based on user role
        this.subscribeToChannels();
        
        // Send connection message
        this.stompClient.send('/app/connect', {}, JSON.stringify({}));
        
        // Process queued notifications
        this.processNotificationQueue();
        
        // Update UI connection status
        this.updateConnectionStatus(true);
        
        // Show connection notification
        this.showNotification({
            type: 'SYSTEM_UPDATE',
            severity: 'SUCCESS',
            title: 'Connected',
            message: 'Real-time notifications enabled',
            dismissAfterSeconds: 3
        });
    }

    /**
     * Handle connection error.
     */
    onError(error) {
        console.error('WebSocket connection error:', error);
        this.connected = false;
        this.updateConnectionStatus(false);
        this.scheduleReconnect();
    }

    /**
     * Subscribe to notification channels based on user role.
     */
    subscribeToChannels() {
        const userRole = this.getUserRole();
        const username = this.getUsername();
        
        // Subscribe to system-wide notifications
        this.subscribe('/topic/system', (message) => {
            this.handleNotification(JSON.parse(message.body));
        });
        
        // Subscribe to role-based notifications
        if (userRole) {
            this.subscribe(`/topic/role/${userRole.toLowerCase()}`, (message) => {
                this.handleNotification(JSON.parse(message.body));
            });
        }
        
        // Subscribe to user-specific notifications
        if (username) {
            this.subscribe(`/user/${username}/queue/notifications`, (message) => {
                this.handleNotification(JSON.parse(message.body));
            });
        }
        
        // Subscribe to emergency alerts
        this.subscribe('/topic/emergency', (message) => {
            this.handleEmergencyNotification(JSON.parse(message.body));
        });
        
        // Subscribe to user status updates
        this.subscribe('/topic/user-status', (message) => {
            this.handleUserStatusUpdate(JSON.parse(message.body));
        });
    }

    /**
     * Helper method to subscribe to a destination.
     */
    subscribe(destination, callback) {
        if (this.stompClient && this.connected) {
            const subscription = this.stompClient.subscribe(destination, callback);
            this.subscriptions.push(subscription);
            return subscription;
        }
    }

    /**
     * Handle incoming notification.
     */
    handleNotification(notification) {
        console.log('Received notification:', notification);
        
        // Add to notification queue if not connected
        if (!this.connected) {
            this.notificationQueue.push(notification);
            return;
        }
        
        // Show notification in UI
        this.showNotification(notification);
        
        // Update notification counter
        this.updateNotificationCounter();
        
        // Play notification sound for important messages
        if (notification.severity === 'CRITICAL' || notification.severity === 'EMERGENCY') {
            this.playNotificationSound();
        }
        
        // Handle special notification types
        switch (notification.type) {
            case 'SLA_BREACH':
                this.handleSLABreach(notification);
                break;
            case 'ASSESSMENT_OVERDUE':
                this.handleAssessmentOverdue(notification);
                break;
            case 'CAPACITY_ALERT':
                this.handleCapacityAlert(notification);
                break;
        }
    }

    /**
     * Handle emergency notifications with special treatment.
     */
    handleEmergencyNotification(notification) {
        console.warn('Emergency notification received:', notification);
        
        // Show emergency modal
        this.showEmergencyModal(notification);
        
        // Flash browser tab
        this.flashBrowserTab();
        
        // Play urgent sound
        this.playEmergencySound();
        
        // Send acknowledgment if required
        if (notification.requiresAck) {
            this.sendAcknowledgment(notification.id);
        }
    }

    /**
     * Show notification in UI.
     */
    showNotification(notification) {
        const notificationContainer = document.getElementById('notification-container');
        if (!notificationContainer) {
            this.createNotificationContainer();
            return this.showNotification(notification);
        }
        
        const notificationElement = this.createNotificationElement(notification);
        notificationContainer.appendChild(notificationElement);
        
        // Auto-dismiss if specified
        if (notification.dismissAfterSeconds > 0) {
            setTimeout(() => {
                this.dismissNotification(notificationElement);
            }, notification.dismissAfterSeconds * 1000);
        }
    }

    /**
     * Create notification HTML element.
     */
    createNotificationElement(notification) {
        const element = document.createElement('div');
        element.className = `notification notification-${notification.severity.toLowerCase()}`;
        element.id = `notification-${notification.id}`;
        
        element.innerHTML = `
            <div class="notification-header">
                <span class="notification-icon">${this.getNotificationIcon(notification.severity)}</span>
                <span class="notification-title">${notification.title}</span>
                <button class="notification-close" onclick="websocketClient.dismissNotification(this.parentElement.parentElement)">×</button>
            </div>
            <div class="notification-message">${notification.message}</div>
            ${notification.actionUrl ? `<div class="notification-actions">
                <button class="btn btn-sm btn-primary" onclick="window.location.href='${notification.actionUrl}'">${notification.actionLabel || 'View'}</button>
            </div>` : ''}
            <div class="notification-meta">
                <small>${notification.source} • ${new Date(notification.timestamp).toLocaleTimeString()}</small>
            </div>
        `;
        
        return element;
    }

    /**
     * Create notification container if it doesn't exist.
     */
    createNotificationContainer() {
        const container = document.createElement('div');
        container.id = 'notification-container';
        container.className = 'notification-container';
        document.body.appendChild(container);
    }

    /**
     * Dismiss notification.
     */
    dismissNotification(element) {
        element.style.opacity = '0';
        element.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (element.parentNode) {
                element.parentNode.removeChild(element);
            }
        }, 300);
    }

    /**
     * Get notification icon based on severity.
     */
    getNotificationIcon(severity) {
        const icons = {
            'INFO': 'ℹ️',
            'SUCCESS': '✅',
            'WARNING': '⚠️',
            'ERROR': '❌',
            'CRITICAL': '🚨',
            'EMERGENCY': '🚨'
        };
        return icons[severity] || 'ℹ️';
    }

    /**
     * Send notification acknowledgment.
     */
    sendAcknowledgment(notificationId) {
        if (this.stompClient && this.connected) {
            this.stompClient.send('/app/ack', {}, notificationId);
        }
    }

    /**
     * Update user status.
     */
    updateUserStatus(status) {
        if (this.stompClient && this.connected) {
            this.stompClient.send('/app/status', {}, status);
        }
    }

    /**
     * Update connection status indicator.
     */
    updateConnectionStatus(connected) {
        const indicator = document.getElementById('ws-connection-status');
        if (indicator) {
            indicator.className = connected ? 'ws-connected' : 'ws-disconnected';
            indicator.textContent = connected ? '🟢 Connected' : '🔴 Disconnected';
        }
    }

    /**
     * Update notification counter.
     */
    updateNotificationCounter() {
        const counter = document.getElementById('notification-counter');
        if (counter) {
            let count = parseInt(counter.textContent || '0');
            counter.textContent = count + 1;
            counter.style.display = 'inline';
        }
    }

    /**
     * Play notification sound.
     */
    playNotificationSound() {
        try {
            const audio = new Audio('/sounds/notification.mp3');
            audio.volume = 0.3;
            audio.play().catch(e => console.log('Audio play failed:', e));
        } catch (error) {
            console.log('Notification sound not available');
        }
    }

    /**
     * Play emergency sound.
     */
    playEmergencySound() {
        try {
            const audio = new Audio('/sounds/emergency.mp3');
            audio.volume = 0.5;
            audio.play().catch(e => console.log('Emergency audio play failed:', e));
        } catch (error) {
            console.log('Emergency sound not available');
        }
    }

    /**
     * Flash browser tab for attention.
     */
    flashBrowserTab() {
        const originalTitle = document.title;
        let flashing = true;
        let count = 0;
        
        const flashInterval = setInterval(() => {
            document.title = flashing ? '🚨 EMERGENCY ALERT' : originalTitle;
            flashing = !flashing;
            count++;
            
            if (count >= 10) {
                clearInterval(flashInterval);
                document.title = originalTitle;
            }
        }, 500);
    }

    /**
     * Show emergency modal.
     */
    showEmergencyModal(notification) {
        // Implementation depends on your modal system
        // This is a basic example
        const modal = document.createElement('div');
        modal.className = 'emergency-modal';
        modal.innerHTML = `
            <div class="emergency-modal-content">
                <h2>🚨 Emergency Alert</h2>
                <h3>${notification.title}</h3>
                <p>${notification.message}</p>
                ${notification.actionUrl ? `<button onclick="window.location.href='${notification.actionUrl}'">${notification.actionLabel}</button>` : ''}
                <button onclick="this.parentElement.parentElement.remove()">Close</button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    /**
     * Process queued notifications after reconnection.
     */
    processNotificationQueue() {
        while (this.notificationQueue.length > 0) {
            const notification = this.notificationQueue.shift();
            this.handleNotification(notification);
        }
    }

    /**
     * Schedule reconnection attempt.
     */
    scheduleReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Scheduling reconnect attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
            
            setTimeout(() => {
                console.log('Attempting to reconnect...');
                this.connect();
            }, this.reconnectInterval);
        } else {
            console.error('Max reconnect attempts reached');
            this.updateConnectionStatus(false);
        }
    }

    /**
     * Get user role from session/local storage.
     */
    getUserRole() {
        // Implementation depends on your authentication system
        return localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
    }

    /**
     * Get username from session/local storage.
     */
    getUsername() {
        // Implementation depends on your authentication system
        return localStorage.getItem('username') || sessionStorage.getItem('username');
    }

    /**
     * Disconnect WebSocket.
     */
    disconnect() {
        if (this.stompClient && this.connected) {
            // Unsubscribe from all subscriptions
            this.subscriptions.forEach(subscription => {
                subscription.unsubscribe();
            });
            this.subscriptions = [];
            
            this.stompClient.disconnect(() => {
                console.log('WebSocket disconnected');
                this.connected = false;
                this.updateConnectionStatus(false);
            });
        }
    }

    /**
     * Handle specific notification types.
     */
    handleSLABreach(notification) {
        // Add SLA-specific handling
        console.warn('SLA Breach:', notification);
    }

    handleAssessmentOverdue(notification) {
        // Add assessment-specific handling
        console.warn('Assessment Overdue:', notification);
    }

    handleCapacityAlert(notification) {
        // Add capacity-specific handling
        console.warn('Capacity Alert:', notification);
    }

    handleUserStatusUpdate(statusUpdate) {
        // Handle user online/offline status updates
        console.log('User status update:', statusUpdate);
    }
}

// Initialize WebSocket client when page loads
let websocketClient;

document.addEventListener('DOMContentLoaded', function() {
    websocketClient = new WebSocketClient();
    
    // Update user status when page becomes visible/hidden
    document.addEventListener('visibilitychange', function() {
        if (websocketClient) {
            const status = document.hidden ? 'away' : 'online';
            websocketClient.updateUserStatus(status);
        }
    });
    
    // Clean disconnect when page unloads
    window.addEventListener('beforeunload', function() {
        if (websocketClient) {
            websocketClient.disconnect();
        }
    });
});

// Export for global access
window.websocketClient = websocketClient;