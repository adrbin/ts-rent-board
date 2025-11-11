import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(): void {
    if (this.socket?.connected) {
      return;
    }

    const token = localStorage.getItem('accessToken');
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';

    this.socket = io(wsUrl, {
      auth: {
        token,
      },
      transports: ['websocket', 'polling'],
    });

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from server:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.handleReconnect();
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      
      setTimeout(() => {
        console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.connect();
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Join user-specific room for notifications
  joinUserRoom(userId: string): void {
    if (this.socket) {
      this.socket.emit('join-user-room', userId);
    }
  }

  // Join apartment-specific room for real-time updates
  joinApartmentRoom(apartmentId: string): void {
    if (this.socket) {
      this.socket.emit('join-apartment-room', apartmentId);
    }
  }

  // Leave apartment room
  leaveApartmentRoom(apartmentId: string): void {
    if (this.socket) {
      this.socket.emit('leave-apartment-room', apartmentId);
    }
  }

  // Listen for new apartment listings
  onNewApartment(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('new-apartment', callback);
    }
  }

  // Listen for apartment updates
  onApartmentUpdate(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('apartment-updated', callback);
    }
  }

  // Listen for user notifications
  onNotification(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('notification', callback);
    }
  }

  // Remove event listeners
  off(event: string, callback?: (...args: any[]) => void): void {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Emit custom events
  emit(event: string, data?: any): void {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  // Check if connected
  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();
export default socketService;
