import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, BloodGroup } from '../types';
import { handleFirestoreError, OperationType } from '../lib/utils';

export function useDonors(currentBloodGroup?: BloodGroup) {
  const [donors, setDonors] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(
      collection(db, 'users'),
      where('available', '==', true)
    );

    if (currentBloodGroup) {
      q = query(q, where('blood_group', '==', currentBloodGroup));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const now = new Date();
      const ninetyDaysAgo = new Date(now.setDate(now.getDate() - 90));

      const docs = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      })) as UserProfile[];

      const filtered = docs.filter(donor => {
        if (!donor.last_donation_date) return true;
        const lastDonation = new Date(donor.last_donation_date);
        return lastDonation < ninetyDaysAgo;
      });

      setDonors(filtered);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentBloodGroup]);

  return { donors, loading };
}
