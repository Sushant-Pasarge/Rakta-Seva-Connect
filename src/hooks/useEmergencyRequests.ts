import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  Timestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { db, serverTimestamp } from '../lib/firebase';
import { EmergencyRequest, BloodGroup, UrgencyLevel, UserProfile } from '../types';
import { calculateDistance, handleFirestoreError, OperationType } from '../lib/utils';

export function useEmergencyRequests(userProfile?: UserProfile | null) {
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [nearbyRequests, setNearbyRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'emergency_requests'),
      where('status', '==', 'pending'),
      orderBy('created_at', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as EmergencyRequest[];
      
      setRequests(docs);

      if (userProfile?.latitude && userProfile?.longitude) {
        const nearby = docs.filter(req => {
          const dist = calculateDistance(
            userProfile.latitude, 
            userProfile.longitude, 
            req.latitude, 
            req.longitude
          );
          return dist <= 10; // 10km radius
        });
        setNearbyRequests(nearby);
      }
      
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'emergency_requests');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile?.latitude, userProfile?.longitude]);

  const createRequest = async (data: Omit<EmergencyRequest, 'id' | 'created_at' | 'status' | 'created_by'>) => {
    if (!userProfile) throw new Error('Must be logged in');
    
    try {
      await addDoc(collection(db, 'emergency_requests'), {
        ...data,
        created_by: userProfile.uid,
        status: 'pending',
        created_at: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'emergency_requests');
    }
  };

  const acceptRequest = async (requestId: string) => {
    if (!userProfile) throw new Error('Must be logged in');
    
    const requestRef = doc(db, 'emergency_requests', requestId);
    try {
      await updateDoc(requestRef, {
        status: 'accepted',
        accepted_by: userProfile.uid
      });

      // Also add to request_responses for donor history
      await addDoc(collection(db, 'request_responses'), {
        request_id: requestId,
        donor_id: userProfile.uid,
        accepted: true,
        created_at: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `emergency_requests/${requestId}`);
    }
  };

  return { requests, nearbyRequests, loading, createRequest, acceptRequest };
}
