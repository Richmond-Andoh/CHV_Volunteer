import { collection, query, where, getDocs, addDoc, Timestamp, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Case } from '../types';

export const checkAndTriggerOutbreak = async (newCase: Case) => {
  // Define "short time" as last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const casesRef = collection(db, 'cases');
  const q = query(
    casesRef,
    where('location', '==', newCase.location),
    where('diagnosis', '==', newCase.diagnosis),
    where('timestamp', '>=', Timestamp.fromDate(sevenDaysAgo))
  );

  const querySnapshot = await getDocs(q);
  const caseCount = querySnapshot.size;

  if (caseCount >= 5) {
    // Check if an alert already exists for this disease and location recently
    const alertsRef = collection(db, 'alerts');
    const alertQuery = query(
      alertsRef,
      where('location', '==', newCase.location),
      where('disease', '==', newCase.diagnosis),
      where('timestamp', '>=', Timestamp.fromDate(sevenDaysAgo))
    );
    
    const existingAlerts = await getDocs(alertQuery);
    
    if (existingAlerts.empty) {
      await addDoc(alertsRef, {
        disease: newCase.diagnosis,
        location: newCase.location,
        message: `⚠️ Possible ${newCase.diagnosis} Outbreak in ${newCase.location} District. ${caseCount} cases detected in the last 7 days.`,
        timestamp: serverTimestamp(),
        caseCount: caseCount
      });
      return true;
    }
  }
  return false;
};
