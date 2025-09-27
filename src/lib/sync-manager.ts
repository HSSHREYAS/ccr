import { dataManager, PredictionHistory } from "./data-persistence";
import { environmentAPI, predictionsAPI } from "./api";
import { toast } from "../hooks/use-toast";

// Interface for data to sync
interface DataToSync {
  predictions: PredictionHistory[];
}

class SyncManager {
  private syncInterval: number | null = null;
  private isOnline: boolean = navigator.onLine;
  private pendingSyncs: DataToSync = { predictions: [] };
  
  constructor() {
    // Listen for online/offline events
    window.addEventListener('online', () => this.handleOnlineStatus(true));
    window.addEventListener('offline', () => this.handleOnlineStatus(false));
    
    // Initialize sync on startup
    this.init();
  }
  
  private init() {
    // Check if we have pending syncs from a previous session
    this.loadPendingSyncs();
    
    // If we're online, try to sync immediately
    if (this.isOnline) {
      this.syncData();
    }
    
    // Set up periodic sync (every 5 minutes when online)
    this.startPeriodicSync();
  }
  
  private handleOnlineStatus(online: boolean) {
    this.isOnline = online;
    
    if (online) {
      toast({
        title: "You're back online",
        description: "Syncing your data with the server...",
        variant: "default"
      });
      
      // Try to sync when we come back online
      this.syncData();
      this.startPeriodicSync();
    } else {
      toast({
        title: "You're offline",
        description: "Changes will be saved locally and synced when you're back online.",
        variant: "default"
      });
      
      // Stop periodic sync when offline
      this.stopPeriodicSync();
    }
  }
  
  private startPeriodicSync() {
    if (this.syncInterval !== null) return;
    
    this.syncInterval = window.setInterval(() => {
      if (this.isOnline) {
        this.syncData();
      }
    }, 5 * 60 * 1000); // 5 minutes
  }
  
  private stopPeriodicSync() {
    if (this.syncInterval !== null) {
      window.clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }
  
  // Add a prediction to the sync queue
  public queuePredictionSync(prediction: PredictionHistory) {
    this.pendingSyncs.predictions.push(prediction);
    this.savePendingSyncs();
    
    // If online, try to sync immediately
    if (this.isOnline) {
      this.syncData();
    }
  }
  
  // Sync data with the server
  private async syncData() {
    if (!this.isOnline || !this.hasPendingSyncs()) return;
    
    try {
      // Process predictions
      const predictionPromises = this.pendingSyncs.predictions.map(async (prediction) => {
        try {
          // Convert prediction to the format expected by the API
          const predictionData = {
            crop: prediction.cropType,
            season: prediction.conditions.season,
            area: prediction.conditions.area,
            rainfall: prediction.conditions.rainfall,
            temperature: prediction.conditions.temperature,
            humidity: prediction.conditions.humidity,
            soilPH: prediction.conditions.soilPh,
            location: prediction.conditions.location,
            useCurrentEnvironment: false
          };
          
          // Send to API
          await predictionsAPI.createPrediction(predictionData);
          
          // Mark as synced by removing from pending queue
          return prediction.id;
        } catch (error) {
          console.error('Failed to sync prediction:', error);
          return null;
        }
      });
      
      // Wait for all prediction syncs to complete
      const syncedPredictionIds = (await Promise.all(predictionPromises)).filter(Boolean) as string[];
      
      // Remove synced predictions from pending queue
      this.pendingSyncs.predictions = this.pendingSyncs.predictions.filter(
        p => !syncedPredictionIds.includes(p.id)
      );
      
      // Save updated pending syncs
      this.savePendingSyncs();
      
      // Notify if all synced successfully
      if (this.hasPendingSyncs() === false) {
        console.log('All data synced successfully');
      }
    } catch (error) {
      console.error('Error during sync:', error);
    }
  }
  
  // Check if we have pending syncs
  private hasPendingSyncs(): boolean {
    return this.pendingSyncs.predictions.length > 0;
  }
  
  // Save pending syncs to localStorage
  private savePendingSyncs() {
    try {
      localStorage.setItem('pendingSyncs', JSON.stringify(this.pendingSyncs));
    } catch (error) {
      console.error('Failed to save pending syncs:', error);
    }
  }
  
  // Load pending syncs from localStorage
  private loadPendingSyncs() {
    try {
      const saved = localStorage.getItem('pendingSyncs');
      if (saved) {
        this.pendingSyncs = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Failed to load pending syncs:', error);
      this.pendingSyncs = { predictions: [] };
    }
  }
  
  // Force sync data now
  public forceSyncNow() {
    if (this.isOnline) {
      return this.syncData();
    } else {
      toast({
        title: "You're offline",
        description: "Can't sync data while offline. Your changes will be saved locally.",
        variant: "destructive"
      });
    }
  }
  
  // Get pending sync counts
  public getPendingSyncCounts() {
    return {
      predictions: this.pendingSyncs.predictions.length
    };
  }
}

export const syncManager = new SyncManager();