import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from './middleware/auth';

interface Client {
  ws: WebSocket;
  userId: string;
  role: string;
  isAlive: boolean;
  subscriptions: Set<string>;
}

interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: string;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Client> = new Map();
  private pingInterval: NodeJS.Timeout | null = null;

  initialize(server: Server): void {
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws',
      clientTracking: false 
    });

    this.wss.on('connection', (ws, req) => {
      this.handleConnection(ws, req);
    });

    // Setup ping interval to keep connections alive
    this.pingInterval = setInterval(() => {
      this.pingClients();
    }, 30000);

    console.log('WebSocket server initialized');
  }

  private handleConnection(ws: WebSocket, req: any): void {
    const clientId = this.generateClientId();
    
    // Create client object
    const client: Client = {
      ws,
      userId: '',
      role: '',
      isAlive: true,
      subscriptions: new Set(['metrics', 'notifications', 'alerts'])
    };

    this.clients.set(clientId, client);

    // Setup event handlers
    ws.on('message', (data) => {
      try {
        const message: WebSocketMessage = JSON.parse(data.toString());
        this.handleMessage(clientId, message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    });

    ws.on('pong', () => {
      const client = this.clients.get(clientId);
      if (client) {
        client.isAlive = true;
      }
    });

    ws.on('close', () => {
      this.clients.delete(clientId);
      console.log(`Client ${clientId} disconnected`);
    });

    ws.on('error', (error) => {
      console.error(`WebSocket error for client ${clientId}:`, error);
      this.clients.delete(clientId);
    });

    // Send welcome message
    this.sendToClient(clientId, {
      type: 'connection',
      data: { status: 'connected', clientId },
      timestamp: new Date().toISOString()
    });
  }

  private handleMessage(clientId: string, message: WebSocketMessage): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    switch (message.type) {
      case 'auth':
        this.handleAuth(clientId, message.data);
        break;
      
      case 'subscribe':
        this.handleSubscribe(clientId, message.data);
        break;
      
      case 'unsubscribe':
        this.handleUnsubscribe(clientId, message.data);
        break;
      
      case 'ping':
        this.sendToClient(clientId, {
          type: 'pong',
          data: null,
          timestamp: new Date().toISOString()
        });
        break;
      
      case 'request':
        this.handleDataRequest(clientId, message.data);
        break;
      
      case 'activity':
        this.broadcastActivity(message.data, client.userId);
        break;
      
      default:
        console.log(`Unknown message type: ${message.type}`);
    }
  }

  private handleAuth(clientId: string, data: any): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    // Validate user authentication (simplified for demo)
    client.userId = data.userId || 'anonymous';
    client.role = data.role || 'guest';

    this.sendToClient(clientId, {
      type: 'auth',
      data: { authenticated: true, userId: client.userId, role: client.role },
      timestamp: new Date().toISOString()
    });

    // Send initial data after authentication
    this.sendInitialData(clientId);
  }

  private handleSubscribe(clientId: string, data: any): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    const topic = data.topic;
    if (topic) {
      client.subscriptions.add(topic);
      console.log(`Client ${clientId} subscribed to ${topic}`);
    }
  }

  private handleUnsubscribe(clientId: string, data: any): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    const topic = data.topic;
    if (topic) {
      client.subscriptions.delete(topic);
      console.log(`Client ${clientId} unsubscribed from ${topic}`);
    }
  }

  private handleDataRequest(clientId: string, data: any): void {
    const { resource } = data;

    switch (resource) {
      case 'metrics':
        this.sendMetricsUpdate(clientId);
        break;
      
      case 'health':
        this.sendHealthStatus(clientId);
        break;
      
      case 'notifications':
        this.sendNotifications(clientId);
        break;
      
      default:
        console.log(`Unknown resource request: ${resource}`);
    }
  }

  private sendInitialData(clientId: string): void {
    // Send initial metrics
    this.sendMetricsUpdate(clientId);
    
    // Send pending notifications
    this.sendNotifications(clientId);
    
    // Send system health
    this.sendHealthStatus(clientId);
  }

  private sendMetricsUpdate(clientId: string): void {
    const metrics = {
      totalClients: 2847,
      activeStaff: 342,
      scheduledVisits: 156,
      completedVisitsToday: 89,
      revenue: {
        daily: 125000,
        monthly: 4200000,
        trend: 8.5
      },
      performance: {
        systemUptime: 99.8,
        avgResponseTime: 142,
        activeUsers: Math.floor(Math.random() * 100) + 250
      }
    };

    this.sendToClient(clientId, {
      type: 'metrics',
      data: metrics,
      timestamp: new Date().toISOString()
    });
  }

  private sendHealthStatus(clientId: string): void {
    const health = {
      status: 'healthy',
      uptime: 99.8,
      services: {
        database: 'operational',
        api: 'operational',
        storage: 'operational',
        cache: 'operational'
      },
      metrics: {
        cpu: Math.floor(Math.random() * 30) + 20,
        memory: Math.floor(Math.random() * 30) + 50,
        disk: Math.floor(Math.random() * 20) + 30,
        network: Math.floor(Math.random() * 100) + 100
      }
    };

    this.sendToClient(clientId, {
      type: 'health',
      data: health,
      timestamp: new Date().toISOString()
    });
  }

  private sendNotifications(clientId: string): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    // Generate sample notifications based on role
    const notifications = this.generateNotificationsForRole(client.role);

    notifications.forEach(notification => {
      this.sendToClient(clientId, {
        type: 'notification',
        data: notification,
        timestamp: new Date().toISOString()
      });
    });
  }

  private generateNotificationsForRole(role: string): any[] {
    const baseNotifications = [
      {
        id: `notif-${Date.now()}-1`,
        title: 'System Update',
        message: 'New features have been added to the platform',
        severity: 'info',
        timestamp: new Date().toISOString(),
        read: false
      }
    ];

    switch (role) {
      case 'super-admin':
        return [
          ...baseNotifications,
          {
            id: `notif-${Date.now()}-2`,
            title: 'Franchise Performance',
            message: 'Mumbai franchise exceeded monthly target by 18%',
            severity: 'success',
            timestamp: new Date().toISOString(),
            read: false
          },
          {
            id: `notif-${Date.now()}-3`,
            title: 'System Alert',
            message: 'Database backup completed successfully',
            severity: 'info',
            timestamp: new Date().toISOString(),
            read: false
          }
        ];
      
      case 'district-manager':
        return [
          ...baseNotifications,
          {
            id: `notif-${Date.now()}-2`,
            title: 'Staff Update',
            message: 'New caregiver application received',
            severity: 'info',
            timestamp: new Date().toISOString(),
            read: false,
            actionUrl: '/recruitment'
          }
        ];
      
      default:
        return baseNotifications;
    }
  }

  private broadcastActivity(activity: any, userId: string): void {
    const message: WebSocketMessage = {
      type: 'activity',
      data: {
        ...activity,
        userId,
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    // Broadcast to all connected clients with activity subscription
    this.clients.forEach((client, clientId) => {
      if (client.subscriptions.has('activity')) {
        this.sendToClient(clientId, message);
      }
    });
  }

  private pingClients(): void {
    this.clients.forEach((client, clientId) => {
      if (!client.isAlive) {
        client.ws.terminate();
        this.clients.delete(clientId);
        return;
      }

      client.isAlive = false;
      client.ws.ping();
    });
  }

  private sendToClient(clientId: string, message: WebSocketMessage): void {
    const client = this.clients.get(clientId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      try {
        client.ws.send(JSON.stringify(message));
      } catch (error) {
        console.error(`Failed to send message to client ${clientId}:`, error);
      }
    }
  }

  // Public methods for sending updates from other parts of the application
  broadcastMetricsUpdate(metrics: any): void {
    const message: WebSocketMessage = {
      type: 'metrics',
      data: metrics,
      timestamp: new Date().toISOString()
    };

    this.clients.forEach((client, clientId) => {
      if (client.subscriptions.has('metrics')) {
        this.sendToClient(clientId, message);
      }
    });
  }

  broadcastNotification(notification: any, targetRole?: string): void {
    const message: WebSocketMessage = {
      type: 'notification',
      data: notification,
      timestamp: new Date().toISOString()
    };

    this.clients.forEach((client, clientId) => {
      if (client.subscriptions.has('notifications')) {
        if (!targetRole || client.role === targetRole) {
          this.sendToClient(clientId, message);
        }
      }
    });
  }

  broadcastAlert(alert: any): void {
    const message: WebSocketMessage = {
      type: 'alert',
      data: alert,
      timestamp: new Date().toISOString()
    };

    this.clients.forEach((client, clientId) => {
      if (client.subscriptions.has('alerts')) {
        this.sendToClient(clientId, message);
      }
    });
  }

  broadcastEmergency(emergency: any): void {
    const message: WebSocketMessage = {
      type: 'emergency',
      data: emergency,
      timestamp: new Date().toISOString()
    };

    // Send to all clients regardless of subscription
    this.clients.forEach((client, clientId) => {
      this.sendToClient(clientId, message);
    });
  }

  private generateClientId(): string {
    return `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  shutdown(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }

    this.clients.forEach((client) => {
      client.ws.close();
    });
    this.clients.clear();

    if (this.wss) {
      this.wss.close();
    }
  }

  // Get statistics
  getStats(): any {
    return {
      connectedClients: this.clients.size,
      clients: Array.from(this.clients.entries()).map(([id, client]) => ({
        id,
        userId: client.userId,
        role: client.role,
        subscriptions: Array.from(client.subscriptions)
      }))
    };
  }
}

// Create singleton instance
export const wsManager = new WebSocketManager();

// Export function to initialize WebSocket with HTTP server
export function initializeWebSocket(server: Server): void {
  wsManager.initialize(server);
  
  // Setup periodic metrics broadcast (every 30 seconds)
  setInterval(() => {
    const metrics = {
      totalClients: Math.floor(Math.random() * 100) + 2800,
      activeStaff: Math.floor(Math.random() * 50) + 320,
      scheduledVisits: Math.floor(Math.random() * 20) + 140,
      completedVisitsToday: Math.floor(Math.random() * 10) + 85,
      revenue: {
        daily: Math.floor(Math.random() * 10000) + 120000,
        monthly: Math.floor(Math.random() * 100000) + 4100000,
        trend: Math.random() * 5 + 5
      }
    };
    
    wsManager.broadcastMetricsUpdate(metrics);
  }, 30000);
  
  // Simulate occasional notifications
  setInterval(() => {
    const notifications = [
      {
        id: `notif-${Date.now()}`,
        title: 'New Client Registration',
        message: 'A new client has been registered in Mumbai branch',
        severity: 'info',
        timestamp: new Date().toISOString(),
        read: false
      },
      {
        id: `notif-${Date.now()}`,
        title: 'Care Plan Update',
        message: 'Care plan for client CL-2024-001 has been updated',
        severity: 'info',
        timestamp: new Date().toISOString(),
        read: false
      },
      {
        id: `notif-${Date.now()}`,
        title: 'Staff Check-in',
        message: 'Caregiver has checked in for scheduled visit',
        severity: 'success',
        timestamp: new Date().toISOString(),
        read: false
      }
    ];
    
    const randomNotification = notifications[Math.floor(Math.random() * notifications.length)];
    wsManager.broadcastNotification(randomNotification);
  }, 60000); // Every minute
}