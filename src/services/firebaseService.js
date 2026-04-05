import { auth, db } from './firebase';
import { 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { 
  ref, 
  get, 
  set, 
  push,
  update, 
  remove, 
  onValue,
  serverTimestamp
} from 'firebase/database';

// ─── Auth ────────────────────────────────────────────────────────────────────

export const loginAdmin = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    const adminRef = ref(db, `admins/${user.uid}`);
    const adminSnapshot = await get(adminRef);
    if (!adminSnapshot.exists() || adminSnapshot.val() !== true) {
      await signOut(auth);
      throw new Error("Access denied: You are not recognized as an administrator.");
    }
    return user;
  } catch (error) {
    throw error;
  }
};

export const logoutAdmin = async () => signOut(auth);

export const checkIsAdmin = async (uid) => {
  if (!uid) return false;
  try {
    const adminRef = ref(db, `admins/${uid}`);
    const adminSnapshot = await get(adminRef);
    return adminSnapshot.exists() && adminSnapshot.val() === true;
  } catch (error) {
    console.error("Error checking admin status:", error);
    return false;
  }
};

export const subscribeToAuthChanges = (callback) => onAuthStateChanged(auth, callback);

// ─── Devices ─────────────────────────────────────────────────────────────────

export const getDevices = async () => {
  const devicesRef = ref(db, 'devices');
  const snapshot = await get(devicesRef);
  return snapshot.exists() ? snapshot.val() : {};
};

export const subscribeToDevices = (callback) => {
  const devicesRef = ref(db, 'devices');
  return onValue(devicesRef, (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : {});
  });
};

export const subscribeToDevice = (deviceId, callback) => {
  const deviceRef = ref(db, `devices/${deviceId}`);
  return onValue(deviceRef, (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
};

export const createDevice = async (deviceId) => {
  const deviceRef = ref(db, `devices/${deviceId}`);
  const initialData = {
    status: 'unassigned',
    ownerUid: null,
    deviceName: deviceId,
    createdAt: Date.now(),
    liveData: {
      pm25: 0, mq135: 0, mq2: 0,
      temperature: 0, humidity: 0, aqi: 0,
      timestamp: Date.now()
    }
  };
  await set(deviceRef, initialData);
};

export const deleteDevice = async (deviceId) => {
  const deviceRef = ref(db, `devices/${deviceId}`);
  await remove(deviceRef);
};

export const updateDevice = async (deviceId, data) => {
  const deviceRef = ref(db, `devices/${deviceId}`);
  await update(deviceRef, data);
};

export const updateDeviceName = async (deviceId, name) => {
  await update(ref(db, `devices/${deviceId}`), { deviceName: name });
};

export const deactivateDevice = async (deviceId) => {
  await update(ref(db, `devices/${deviceId}`), { status: 'inactive' });
};

export const activateDevice = async (deviceId) => {
  await update(ref(db, `devices/${deviceId}`), { status: 'unassigned' });
};

export const assignDeviceToUser = async (deviceId, uid) => {
  // Update device node
  await update(ref(db, `devices/${deviceId}`), { ownerUid: uid, status: 'assigned' });
  // Update user node
  await update(ref(db, `users/${uid}`), { deviceId });
};

export const unassignDevice = async (deviceId, currentOwnerUid) => {
  // Clear device node
  await update(ref(db, `devices/${deviceId}`), { ownerUid: null, status: 'unassigned' });
  // Clear user node if we know the owner
  if (currentOwnerUid) {
    await update(ref(db, `users/${currentOwnerUid}`), { deviceId: null });
  }
};

// ─── Users ───────────────────────────────────────────────────────────────────

export const getUsers = async () => {
  const usersRef = ref(db, 'users');
  const snapshot = await get(usersRef);
  return snapshot.exists() ? snapshot.val() : {};
};

export const subscribeToUsers = (callback) => {
  const usersRef = ref(db, 'users');
  return onValue(usersRef, (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : {});
  });
};

export const blockUser = async (uid) => {
  await update(ref(db, `users/${uid}`), { blocked: true });
};

export const unblockUser = async (uid) => {
  await update(ref(db, `users/${uid}`), { blocked: false });
};

export const resetUserDevice = async (uid, deviceId) => {
  // Clear user's deviceId
  await update(ref(db, `users/${uid}`), { deviceId: null });
  // If we know the device, unassign it too
  if (deviceId) {
    await update(ref(db, `devices/${deviceId}`), { ownerUid: null, status: 'unassigned' });
  }
};

// ─── Alerts ──────────────────────────────────────────────────────────────────

export const subscribeToAlerts = (callback) => {
  const alertsRef = ref(db, 'alerts');
  return onValue(alertsRef, (snapshot) => {
    if (!snapshot.exists()) return callback([]);
    const data = snapshot.val();
    // Flatten into array sorted newest first
    const alerts = Object.entries(data)
      .flatMap(([deviceId, deviceAlerts]) =>
        typeof deviceAlerts === 'object' && !deviceAlerts.severity
          ? Object.entries(deviceAlerts).map(([alertId, alert]) => ({
              id: alertId, deviceId, ...alert
            }))
          : [{ id: deviceId, ...deviceAlerts }]
      )
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    callback(alerts);
  });
};

// ─── Logs ────────────────────────────────────────────────────────────────────

export const subscribeToLogs = (callback) => {
  const logsRef = ref(db, 'logs');
  return onValue(logsRef, (snapshot) => {
    if (!snapshot.exists()) return callback([]);
    const data = snapshot.val();
    const logs = Object.entries(data)
      .map(([id, log]) => ({ id, ...log }))
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    callback(logs);
  });
};

// ─── Analytics (History) ─────────────────────────────────────────────────────

export const subscribeToDeviceHistory = (deviceId, callback) => {
  const histRef = ref(db, `devices/${deviceId}/history`);
  return onValue(histRef, (snapshot) => {
    if (!snapshot.exists()) return callback([]);
    const data = snapshot.val();
    const history = Object.entries(data)
      .map(([id, entry]) => ({ id, ...entry }))
      .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    callback(history);
  });
};

// ─── App Config (APK) ────────────────────────────────────────────────────────

export const subscribeToAppConfig = (callback) => {
  const configRef = ref(db, 'appConfig');
  return onValue(configRef, (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : {});
  });
};

export const updateAppConfig = async (data) => {
  await update(ref(db, 'appConfig'), data);
};

// ─── Notifications ───────────────────────────────────────────────────────────

export const sendBroadcastNotification = async (title, message) => {
  const notifRef = push(ref(db, 'notifications/broadcast'));
  await set(notifRef, {
    title,
    message,
    timestamp: Date.now(),
    sent: false,
  });
};

export const sendTargetedNotification = async (type, target, title, message) => {
  const notifRef = push(ref(db, 'notifications/targeted'));
  await set(notifRef, {
    type,          // 'device' | 'user'
    target,        // deviceId or uid
    title,
    message,
    timestamp: Date.now(),
    sent: false,
  });
};

export const subscribeToNotifications = (callback) => {
  const notifRef = ref(db, 'notifications');
  return onValue(notifRef, (snapshot) => {
    if (!snapshot.exists()) return callback({ broadcast: [], targeted: [] });
    const data = snapshot.val();
    const broadcast = data.broadcast
      ? Object.entries(data.broadcast).map(([id, n]) => ({ id, ...n })).sort((a,b) => b.timestamp - a.timestamp)
      : [];
    const targeted = data.targeted
      ? Object.entries(data.targeted).map(([id, n]) => ({ id, ...n })).sort((a,b) => b.timestamp - a.timestamp)
      : [];
    callback({ broadcast, targeted });
  });
};
