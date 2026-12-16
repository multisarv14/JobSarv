import { collection, getDocs, query, QueryConstraint } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Reads a whole Firestore collection (optionally filtered) and returns each
 * document with its id merged in. Callers own the mapping to a typed shape.
 */
export const fetchCollection = async <T extends { id: string }>(
    name: string,
    ...constraints: QueryConstraint[]
): Promise<T[]> => {
    const snapshot = await getDocs(query(collection(db, name), ...constraints));
    return snapshot.docs.map(document => ({ ...document.data(), id: document.id }) as T);
};
