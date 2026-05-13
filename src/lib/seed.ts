import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from './firebase';
import { handleFirestoreError, OperationType } from './utils';

const SAMPLE_DONORS = [
  {
    full_name: "Arjun Das",
    phone: "+91 91234 56789",
    blood_group: "O+",
    available: true,
    city: "Bengaluru",
    latitude: 12.9784,
    longitude: 77.6408,
    profile_image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun",
    created_at: serverTimestamp()
  },
  {
    full_name: "Kavya Iyer",
    phone: "+91 82345 67890",
    blood_group: "A-",
    available: true,
    city: "Bengaluru",
    latitude: 12.9352,
    longitude: 77.6245,
    profile_image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kavya",
    created_at: serverTimestamp()
  },
  {
    full_name: "Naveen Gowda",
    phone: "+91 73456 78901",
    blood_group: "B+",
    available: true,
    city: "Bengaluru",
    latitude: 12.9063,
    longitude: 77.5857,
    profile_image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Naveen",
    created_at: serverTimestamp()
  },
  {
    full_name: "Shanti Hegde",
    phone: "+91 64567 89012",
    blood_group: "AB+",
    available: true,
    city: "Bengaluru",
    latitude: 12.9988,
    longitude: 77.5694,
    profile_image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Shanti",
    created_at: serverTimestamp()
  },
  {
    full_name: "Meera Kulkarni",
    phone: "+91 95678 90123",
    blood_group: "O-",
    available: true,
    city: "Bengaluru",
    latitude: 12.9300,
    longitude: 77.5830,
    profile_image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Meera",
    created_at: serverTimestamp()
  }
];

const SAMPLE_REQUESTS = [
  {
    patient_name: "Manjunath K",
    blood_group: "B+",
    units_needed: 2,
    hospital_name: "Manipal Hospital",
    urgency: "critical",
    status: "pending",
    latitude: 12.9592,
    longitude: 77.6444,
    city: "Bengaluru",
    created_at: serverTimestamp()
  },
  {
    patient_name: "Lakshmi Narayana",
    blood_group: "O+",
    units_needed: 1,
    hospital_name: "St. John's Medical College",
    urgency: "high",
    status: "pending",
    latitude: 12.9344,
    longitude: 77.6111,
    city: "Bengaluru",
    created_at: serverTimestamp()
  }
];

export async function seedDonors() {
  const usersRef = collection(db, 'users');
  for (const donor of SAMPLE_DONORS) {
    try {
      await addDoc(usersRef, donor);
      console.log(`Added donor: ${donor.full_name}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'users');
    }
  }

  const requestsRef = collection(db, 'emergency_requests');
  const currentUser = auth.currentUser;
  
  for (const request of SAMPLE_REQUESTS) {
    try {
      // Use actual current user ID to pass security rules
      await addDoc(requestsRef, { 
        ...request, 
        created_by: currentUser?.uid || 'system_demo' 
      });
      console.log(`Added request: ${request.patient_name}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'emergency_requests');
    }
  }
  return true;
}
