import { toast } from "@/hooks/use-toast";

export interface WebSocketMessage {
  type: 'metrics' | 'notification' | 'alert' | 'activity' | 'health' | 'emergency' | 'pong' | 'connection' | 'auth' | 'ping';
  data: any;
  timestamp: string;
}

export interface NotificationData {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private pingInterval: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000; // Start with 3 seconds
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  private isIntentionallyClosed = false;
  private messageQueue: WebSocketMessage[] = [];
  private isConnected = false;

  constructor() {
    // Auto-connect re-enabled after fixing URL construction issues
    this.connect();
  }

  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return;
    }

    this.isIntentionallyClosed = false;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    
    // FIXED: Properly construct WebSocket URL with fallback port handling
    let host = window.location.host;
    console.log('Original window.location.host:', host);
    
    if (!host || host.includes('undefined') || !host.includes(':')) {
      // Fallback: construct host from hostname and port
      const hostname = window.location.hostname || 'localhost';
      let port = window.location.port;
      
      // If no port specified, use default ports or detected port from current URL
      if (!port) {
        // Try to extract port from current URL or use defaults
        const currentUrl = window.location.href;
        const portMatch = currentUrl.match(/:([0-9]+)/);
        if (portMatch && portMatch[1]) {
          port = portMatch[1];
        } else {
          // Use environment-specific defaults
          port = window.location.protocol === 'https:' ? '443' : '5000';
        }
      }
      
      host = `${hostname}:${port}`;
      console.log('Constructed fallback host:', host);
    }
    
    let wsUrl = `${protocol}//${host}/ws`;
    console.log('WebSocket connecting to:', wsUrl);
    
    // Add authentication token to URL for demo mode
    const userData = localStorage.getItem('careconnect_user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        // Generate a demo token for WebSocket authentication
        const demoToken = `demo_${user.id}_${Date.now()}`;
        wsUrl += `?token=${demoToken}`;
      } catch (error) {
        console.error('Failed to parse user data for WebSocket auth:', error);
      }
    }

    try {
      this.ws = new WebSocket(wsUrl);
      this.setupEventHandlers();
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.scheduleReconnect();
    }
  }

  private setupEventHandlers(): void {
    if (!this.ws) return;

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.reconnectDelay = 3000; // Reset delay
      
      // Authentication is now handled in the connection URL
      // Send a ping to confirm connection
      this.send({
        type: 'ping',
        data: null,
        timestamp: new Date().toISOString()
      });

      // Process queued messages
      while (this.messageQueue.length > 0) {
        const message = this.messageQueue.shift();
        if (message) {
          this.send(message);
        }
      }

      // Setup ping to keep connection alive
      this.setupPing();
      
      // Notify listeners of connection
      this.notifyListeners('connection', { connected: true });
    };

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      this.isConnected = false;
    };

    this.ws.onclose = (event) => {
      console.log('WebSocket disconnected:', event.code, event.reason);
      this.isConnected = false;
      this.clearPing();
      
      // Notify listeners of disconnection
      this.notifyListeners('connection', { connected: false });

      // Attempt to reconnect if not intentionally closed
      if (!this.isIntentionallyClosed && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.scheduleReconnect();
      }
    };
  }

  private setupPing(): void {
    this.clearPing();
    this.pingInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.send({
          type: 'ping',
          data: null,
          timestamp: new Date().toISOString()
        });
      }
    }, 30000); // Ping every 30 seconds
  }

  private clearPing(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    this.reconnectAttempts++;
    const delay = Math.min(this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1), 30000);
    
    console.log(`Scheduling reconnect attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay}ms`);
    
    this.reconnectTimeout = setTimeout(() => {
      console.log('Attempting to reconnect...');
      this.connect();
    }, delay);
  }

  private handleMessage(message: WebSocketMessage): void {
    switch (message.type) {
      case 'metrics':
        this.notifyListeners('metrics', message.data);
        break;
      
      case 'notification':
        this.handleNotification(message.data);
        break;
      
      case 'alert':
        this.handleAlert(message.data);
        break;
      
      case 'activity':
        this.notifyListeners('activity', message.data);
        break;
      
      case 'health':
        this.notifyListeners('health', message.data);
        break;
      
      case 'emergency':
        this.handleEmergency(message.data);
        break;
      
      case 'pong':
        // Handle pong response - connection is alive
        console.log('WebSocket pong received - connection healthy');
        break;
      
      case 'connection':
      case 'auth':
        // Handle connection/auth confirmation messages
        console.log(`WebSocket ${message.type} confirmed:`, message.data);
        break;
      
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  private handleNotification(data: NotificationData): void {
    // Show toast notification
    toast({
      title: data.title,
      description: data.message,
      variant: data.severity === 'error' ? 'destructive' : 'default',
    });

    // Notify listeners
    this.notifyListeners('notification', data);
  }

  private handleAlert(data: any): void {
    // Handle system alerts
    toast({
      title: "System Alert",
      description: data.message,
      variant: 'destructive',
    });

    // Notify listeners
    this.notifyListeners('alert', data);
  }

  private handleEmergency(data: any): void {
    // Handle emergency alerts with high priority
    toast({
      title: "🚨 EMERGENCY",
      description: data.message,
      variant: 'destructive',
    });

    // Play alert sound if enabled
    if (this.isAlertSoundEnabled()) {
      this.playAlertSound();
    }

    // Notify listeners
    this.notifyListeners('emergency', data);
  }

  private isAlertSoundEnabled(): boolean {
    return localStorage.getItem('alert_sound_enabled') !== 'false';
  }

  private playAlertSound(): void {
    // Create and play alert sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 880; // A5 note
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  }

  send(message: WebSocketMessage | any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      // Queue message if not connected
      this.messageQueue.push(message);
      
      // Attempt to reconnect
      if (!this.isConnected && !this.isIntentionallyClosed) {
        this.connect();
      }
    }
  }

  subscribe(event: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    
    this.listeners.get(event)?.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  private notifyListeners(event: string, data: any): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in WebSocket listener for ${event}:`, error);
        }
      });
    }
  }

  disconnect(): void {
    this.isIntentionallyClosed = true;
    this.clearPing();
    
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    this.isConnected = false;
    this.messageQueue = [];
    this.listeners.clear();
  }

  isConnectionActive(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  getConnectionStatus(): 'connected' | 'connecting' | 'disconnected' {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return 'connected';
    } else if (this.ws?.readyState === WebSocket.CONNECTING) {
      return 'connecting';
    }
    return 'disconnected';
  }

  // Request specific data updates
  requestMetricsUpdate(): void {
    this.send({
      type: 'request',
      data: { resource: 'metrics' },
      timestamp: new Date().toISOString()
    });
  }

  requestHealthStatus(): void {
    this.send({
      type: 'request',
      data: { resource: 'health' },
      timestamp: new Date().toISOString()
    });
  }

  // Send activity
  sendActivity(activity: any): void {
    this.send({
      type: 'activity',
      data: activity,
      timestamp: new Date().toISOString()
    });
  }
}

// Create singleton instance
export const websocketService = new WebSocketService();