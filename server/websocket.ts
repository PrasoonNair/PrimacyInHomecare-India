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
  // SECURITY: Add territorial context for proper scoping
  franchiseId?: string;
  districtId?: string;
  branchId?: string;
  organizationId?: string;
  permissions: string[];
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

  private async handleConnection(ws: WebSocket, req: any): Promise<void> {
    const clientId = this.generateClientId();
    
    // SECURITY FIX: Enforce JWT authentication on WebSocket connection
    try {
      const authenticatedUser = await this.authenticateWebSocketConnection(req);
      
      if (!authenticatedUser) {
        // SECURITY: Close connection immediately if authentication fails
        ws.close(1008, 'Authentication required');
        return;
      }

      // Create authenticated client object with validated user data
      const client: Client = {
        ws,
        userId: authenticatedUser.id,
        role: authenticatedUser.role.code,
        isAlive: true,
        subscriptions: new Set(['metrics', 'notifications', 'alerts']),
        permissions: authenticatedUser.permissions,
        franchiseId: authenticatedUser.franchiseId,
        districtId: authenticatedUser.districtId,
        branchId: authenticatedUser.branchId,
        organizationId: authenticatedUser.organizationId
      };

      this.clients.set(clientId, client);

      // Setup event handlers
      ws.on('message', (data) => {
        try {
          const message: WebSocketMessage = JSON.parse(data.toString());
          this.handleMessage(clientId, message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
          // SECURITY: Close connection on invalid messages
          ws.close(1003, 'Invalid message format');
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
        console.log(`Authenticated client ${clientId} (${authenticatedUser.username}) disconnected`);
      });

      ws.on('error', (error) => {
        console.error(`WebSocket error for authenticated client ${clientId}:`, error);
        this.clients.delete(clientId);
      });

      // Send authenticated welcome message
      this.sendToClient(clientId, {
        type: 'connection',
        data: { 
          status: 'authenticated', 
          clientId,
          user: {
            id: authenticatedUser.id,
            username: authenticatedUser.username,
            role: authenticatedUser.role.code,
            permissions: authenticatedUser.permissions
          }
        },
        timestamp: new Date().toISOString()
      });

      // Send initial authenticated data
      this.sendInitialData(clientId);
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      // SECURITY: Close connection on any authentication error
      ws.close(1008, 'Authentication failed');
    }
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

  // SECURITY FIX: Authenticate WebSocket connections using JWT
  private async authenticateWebSocketConnection(req: any): Promise<any | null> {
    try {
      // Try to get token from multiple sources (similar to HTTP auth middleware)
      let token: string | null = null;
      
      // 1. Check query parameter for token (common for WebSocket auth)
      if (req.url) {
        const url = new URL(req.url, 'http://localhost');
        token = url.searchParams.get('token');
      }
      
      // 2. Check Sec-WebSocket-Protocol header (RFC 6455 standard)
      if (!token && req.headers['sec-websocket-protocol']) {
        const protocols = req.headers['sec-websocket-protocol'].split(',');
        const tokenProtocol = protocols.find(p => p.trim().startsWith('access_token.'));
        if (tokenProtocol) {
          token = tokenProtocol.trim().substring('access_token.'.length);
        }
      }
      
      // 3. Check Cookie header for auth_token (consistent with HTTP auth)
      if (!token && req.headers.cookie) {
        const cookies = req.headers.cookie.split(';');
        const authCookie = cookies.find(cookie => cookie.trim().startsWith('auth_token='));
        if (authCookie) {
          token = authCookie.trim().substring('auth_token='.length);
        }
      }
      
      // SECURITY: Reject connection if no token provided
      if (!token) {
        console.warn('WebSocket connection rejected: No authentication token provided');
        return null;
      }
      
      // SECURITY FIX: Allow demo tokens in development mode only
      if (process.env.NODE_ENV === 'development' && token.startsWith('demo_')) {
        // Extract user info from demo token format: demo_userId_timestamp
        const [, userId] = token.split('_');
        if (userId) {
          // Generate demo user for WebSocket based on userId
          const { getDemoUser } = await import('./middleware/auth');
          const demoUser = getDemoUser('district-manager'); // Default demo role
          demoUser.id = userId;
          console.log(`WebSocket demo authenticated: ${demoUser.username} (${demoUser.role.code})`);
          return demoUser;
        }
      }
      
      // SECURITY: Reject invalid demo tokens explicitly
      if (token === 'test-token-auto-login' || token === 'demo-token') {
        console.warn('WebSocket connection rejected: Demo token not allowed');
        return null;
      }
      
      // SECURITY: Validate JWT token format
      const tokenParts = token.split('.');
      if (tokenParts.length !== 3) {
        console.warn('WebSocket connection rejected: Invalid token format');
        return null;
      }
      
      // SECURITY: Verify JWT token using same secret as HTTP auth
      const decoded = jwt.verify(token, getJwtSecret()) as any;
      
      if (!decoded.userId) {
        console.warn('WebSocket connection rejected: Invalid token payload');
        return null;
      }
      
      // SECURITY FIX: For WebSocket in demo mode, explicitly handle demo users
      // Never use getUserWithRole for demo users as it's now security hardened
      let user = null;
      
      // Check if this is a demo mode JWT with valid demo UUID
      const demoUUIDs = [
        '550e8400-e29b-41d4-a716-446655440001', // super-admin
        '550e8400-e29b-41d4-a716-446655440002', // org-admin  
        '550e8400-e29b-41d4-a716-446655440003', // franchise-owner
        '550e8400-e29b-41d4-a716-446655440004', // district-manager
        '550e8400-e29b-41d4-a716-446655440005', // branch-manager
        '550e8400-e29b-41d4-a716-446655440006', // care-coordinator
        '550e8400-e29b-41d4-a716-446655440007', // caregiver
        '550e8400-e29b-41d4-a716-446655440008'  // family-member
      ];
      
      if (process.env.NODE_ENV === 'development' && process.env.DEMO_MODE === 'true' && demoUUIDs.includes(decoded.userId)) {
        // Extract role from demo UUID mapping for WebSocket demo auth
        const uuidToRole: { [key: string]: string } = {
          '550e8400-e29b-41d4-a716-446655440001': 'super-admin',
          '550e8400-e29b-41d4-a716-446655440002': 'org-admin',
          '550e8400-e29b-41d4-a716-446655440003': 'franchise-owner',
          '550e8400-e29b-41d4-a716-446655440004': 'district-manager',
          '550e8400-e29b-41d4-a716-446655440005': 'branch-manager',
          '550e8400-e29b-41d4-a716-446655440006': 'care-coordinator',
          '550e8400-e29b-41d4-a716-446655440007': 'caregiver',
          '550e8400-e29b-41d4-a716-446655440008': 'family-member'
        };
        const roleCode = uuidToRole[decoded.userId];
        if (roleCode) {
          const { getDemoUser } = await import('./middleware/auth');
          user = getDemoUser(roleCode);
        }
      } else {
        // Production: Get user from database using security-hardened function
        const { getUserWithRole } = await import('./middleware/auth');
        user = await getUserWithRole(decoded.userId);
      }
      
      if (!user) {
        console.warn('WebSocket connection rejected: User not found or authentication failed');
        return null;
      }
      
      if (!user.isActive) {
        console.warn('WebSocket connection rejected: User account inactive');
        return null;
      }
      
      console.log(`WebSocket authenticated: ${user.username} (${user.role.code})`);
      return user;
    } catch (error) {
      console.error('WebSocket JWT verification failed:', error);
      return null;
    }
  }

  // DEPRECATED: Remove auth message handling since auth happens at connection time
  private handleAuth(clientId: string, data: any): void {
    // SECURITY FIX: Authentication now happens at connection time, not via message
    // This prevents post-connection privilege escalation
    this.sendToClient(clientId, {
      type: 'auth',
      data: { 
        error: 'Authentication handled at connection time', 
        message: 'WebSocket connections are authenticated during handshake'
      },
      timestamp: new Date().toISOString()
    });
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

  private async sendMetricsUpdate(clientId: string): Promise<void> {
    const client = this.clients.get(clientId);
    if (!client) return;

    // SECURITY FIX: Apply territorial scoping to metrics
    try {
      // Import storage for real scoped data
      const { storage } = await import('./storage');
      
      let metrics: any = {};
      
      // Apply same scoping logic as REST API endpoints
      if (client.role === 'super-admin') {
        // Super admin can see global metrics
        metrics = await this.getSuperAdminMetrics();
      } else if (client.role === 'franchise-owner' && client.franchiseId) {
        // Franchise owner sees only their franchise metrics
        metrics = await this.getFranchiseMetrics(client.franchiseId);
      } else if (client.role === 'district-manager' && client.districtId) {
        // District manager sees only their district metrics  
        metrics = await this.getDistrictMetrics(client.districtId);
      } else if (client.role === 'branch-manager' && client.branchId) {
        // Branch manager sees only their branch metrics
        metrics = await this.getBranchMetrics(client.branchId);
      } else {
        // No metrics for unauthorized roles
        metrics = { error: 'Insufficient permissions for metrics access' };
      }

      this.sendToClient(clientId, {
        type: 'metrics',
        data: metrics,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to send scoped metrics:', error);
      this.sendToClient(clientId, {
        type: 'metrics',
        data: { error: 'Failed to load metrics' },
        timestamp: new Date().toISOString()
      });
    }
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

    // SECURITY FIX: Apply territorial filtering to activity broadcasts
    this.clients.forEach((client, clientId) => {
      if (client.subscriptions.has('activity')) {
        // Only send to clients within same territorial scope
        if (this.isWithinScope(client, activity)) {
          this.sendToClient(clientId, message);
        }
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
    // DEPRECATED: This method sends unscoped metrics to all clients
    // Use broadcastScopedMetrics() instead for security
    console.warn('broadcastMetricsUpdate is deprecated - use broadcastScopedMetrics for security');
    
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

  // SECURITY: Broadcast territorially-scoped metrics to each client
  async broadcastScopedMetrics(): Promise<void> {
    for (const [clientId, client] of Array.from(this.clients.entries())) {
      try {
        if (client.subscriptions.has('metrics')) {
          // Send scoped metrics to each client individually
          await this.sendMetricsUpdate(clientId);
        }
      } catch (error) {
        console.error(`Failed to send scoped metrics to client ${clientId}:`, error);
      }
    }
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

    // SECURITY FIX: Apply territorial filtering even to emergency broadcasts  
    this.clients.forEach((client, clientId) => {
      // Only send emergency to clients within same territorial scope
      if (this.isWithinScope(client, emergency)) {
        this.sendToClient(clientId, message);
      }
    });
  }

  private generateClientId(): string {
    return `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // SECURITY: Territorial scoping helper methods
  private isWithinScope(client: Client, data: any): boolean {
    // Super admin can see everything
    if (client.role === 'super-admin') {
      return true;
    }
    
    // Check if data belongs to client's territorial scope
    if (data.franchiseId && client.franchiseId && data.franchiseId !== client.franchiseId) {
      return false;
    }
    
    if (data.districtId && client.districtId && data.districtId !== client.districtId) {
      return false;
    }
    
    if (data.branchId && client.branchId && data.branchId !== client.branchId) {
      return false;
    }
    
    return true;
  }

  // SECURITY: Scoped metrics methods
  private async getSuperAdminMetrics(): Promise<any> {
    const { storage } = await import('./storage');
    return {
      totalClients: await storage.getClientCount(),
      activeStaff: await storage.getActiveStaffCount(),
      totalRevenue: await storage.getTotalRevenue(),
      systemHealth: 'operational'
    };
  }

  private async getFranchiseMetrics(franchiseId: string): Promise<any> {
    const { storage } = await import('./storage');
    return {
      totalClients: await storage.getClientCountByFranchise(franchiseId),
      activeStaff: await storage.getActiveStaffCountByFranchise(franchiseId),
      revenue: await storage.getRevenueByFranchise(franchiseId),
      franchiseId
    };
  }

  private async getDistrictMetrics(districtId: string): Promise<any> {
    const { storage } = await import('./storage');
    return {
      totalClients: await storage.getClientCountByDistrict(districtId),
      activeStaff: await storage.getActiveStaffCountByDistrict(districtId),
      revenue: await storage.getRevenueByDistrict(districtId),
      districtId
    };
  }

  private async getBranchMetrics(branchId: string): Promise<any> {
    const { storage } = await import('./storage');
    return {
      totalClients: await storage.getClientCountByBranch(branchId),
      activeStaff: await storage.getActiveStaffCountByBranch(branchId),
      revenue: await storage.getRevenueByBranch(branchId),
      branchId
    };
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
  
  // SECURITY FIX: Territorial-scoped periodic metrics broadcast (every 30 seconds)
  setInterval(async () => {
    // Instead of broadcasting same metrics to everyone, 
    // send scoped metrics to each connected client
    wsManager.broadcastScopedMetrics();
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