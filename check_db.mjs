import { db } from './server/firebase.js';
import { collection, getDocs } from 'firebase/firestore';

async function run() {
  const q = await getDocs(collection(db, 'Users'));
  console.log("Users in DB:");
  q.forEach(doc => console.log(doc.id, doc.data()));
  process.exit(0);
}
run();
