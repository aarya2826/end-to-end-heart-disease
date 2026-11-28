import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase.js";
import type { PatientForm, RiskLevel, SavedCheck } from "../types";
import { FEATURE_LABELS } from "../constants/features";
import { friendlyFirebaseError } from "./firebaseErrors";

const FEATURE_KEYS = Object.keys(FEATURE_LABELS) as (keyof PatientForm)[];

function checksRef(uid: string) {
  if (!db) throw new Error("Firebase is not configured yet.");
  return collection(db, "users", uid, "checks");
}

export async function saveCheck(
  uid: string,
  inputs: PatientForm,
  riskPercent: number,
  riskLevel: RiskLevel,
): Promise<string> {
  try {
    const payload: Record<string, unknown> = {
      ...inputs,
      riskPercent,
      riskLevel,
      createdAt: serverTimestamp(),
    };
    const created = await addDoc(checksRef(uid), payload);
    return created.id;
  } catch (error) {
    throw new Error(friendlyFirebaseError(error));
  }
}

export async function listChecks(uid: string): Promise<SavedCheck[]> {
  try {
    const snapshot = await getDocs(query(checksRef(uid), orderBy("createdAt", "asc")));
    return snapshot.docs.map((item) => {
      const data = item.data();
      const inputs = {} as PatientForm;
      for (const key of FEATURE_KEYS) {
        inputs[key] = Number(data[key] ?? 0);
      }
      const createdAt = data.createdAt?.toDate?.() ?? new Date();
      return {
        id: item.id,
        inputs,
        riskPercent: Number(data.riskPercent ?? 0),
        riskLevel: (data.riskLevel as RiskLevel) ?? "moderate",
        createdAt,
      };
    });
  } catch (error) {
    throw new Error(friendlyFirebaseError(error));
  }
}

export async function deleteCheck(uid: string, id: string): Promise<void> {
  try {
    if (!db) throw new Error("Firebase is not configured yet.");
    await deleteDoc(doc(db, "users", uid, "checks", id));
  } catch (error) {
    throw new Error(friendlyFirebaseError(error));
  }
}

export async function deleteAllChecks(uid: string): Promise<void> {
  try {
    if (!db) throw new Error("Firebase is not configured yet.");
    const snapshot = await getDocs(checksRef(uid));
    const batch = writeBatch(db);
    snapshot.docs.forEach((item) => batch.delete(item.ref));
    await batch.commit();
  } catch (error) {
    throw new Error(friendlyFirebaseError(error));
  }
}
