import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";
import { db } from "./firebase";

// Generic function to get all documents from a collection
export const getCollection = async (collectionName: string) => {
  if (!db) return [];
  const querySnapshot = await getDocs(collection(db, collectionName));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Generic function to add a document to a collection
export const addDocument = async (collectionName: string, data: any) => {
  if (!db) throw new Error("Database not initialized");
  return await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: new Date().toISOString()
  });
};

// Real-time listener for a collection
export const subscribeToCollection = (collectionName: string, callback: (data: any[]) => void) => {
  if (!db) return () => { };
  const q = query(collection(db, collectionName), orderBy("createdAt", "desc"));
  return onSnapshot(q, (querySnapshot) => {
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
};

// Generic function to update a document
export const updateDocument = async (collectionName: string, id: string, data: any) => {
  if (!db) throw new Error("Database not initialized");
  await updateDoc(doc(db, collectionName, id), {
    ...data,
    updatedAt: new Date().toISOString()
  });
};

// Generic function to delete a document
export const deleteDocument = async (collectionName: string, id: string) => {
  if (!db) throw new Error("Database not initialized");
  await deleteDoc(doc(db, collectionName, id));
};

// Specific functions for our modules
export const adminService = {
  // Vendors
  getVendors: () => getCollection("vendors"),
  addVendor: (vendor: any) => addDocument("vendors", vendor),
  deleteVendor: (id: string) => deleteDocument("vendors", id),

  // Items
  getItems: () => getCollection("items"),
  addItem: (item: any) => addDocument("items", item),
  deleteItem: (id: string) => deleteDocument("items", id),

  // Drivers
  getDrivers: () => getCollection("drivers"),
  addDriver: (driver: any) => addDocument("drivers", driver),
  deleteDriver: (id: string) => deleteDocument("drivers", id),

  // Orders
  getOrders: () => getCollection("orders"),
  addOrder: (order: any) => addDocument("orders", order),

  // Banners
  getBanners: () => getCollection("banners"),
  addBanner: (banner: any) => addDocument("banners", banner),
  deleteBanner: (id: string) => deleteDocument("banners", id),

  // Users
  getUsers: () => getCollection("users"),
  addUser: (user: any) => addDocument("users", user),
  deleteUser: (id: string) => deleteDocument("users", id),

  // Services
  getServices: () => getCollection("services"),
  addService: (service: any) => addDocument("services", service),
  updateService: (id: string, service: any) => updateDocument("services", id, service),
  deleteService: (id: string) => deleteDocument("services", id),
};
