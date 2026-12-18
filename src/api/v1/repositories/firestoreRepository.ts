import {
    DocumentData,
    DocumentReference,
    DocumentSnapshot,
    QuerySnapshot,
    UpdateData,
} from "firebase-admin/firestore";
import { db } from "../../../../config/firebaseConfig";
import { RepositoryError } from "../errors/errors";
import { getErrorMessage } from "../utils/errorUtils";

/**
 * Creates a new document in a Firestore collection.
 * @param collectionName - Name of the Firestore collection
 * @param data - Document fields to save
 * @param id - Optional custom document ID
 * @returns The created document ID
 * @throws RepositoryError if creation fails
 */
export const createDocument = async <T>(
    collectionName: string,
    data: Partial<T>,
    id?: string
): Promise<string> => {
    try {
        let docRef: DocumentReference;

        if (id) {
            docRef = db.collection(collectionName).doc(id);
            await docRef.set(data as DocumentData);
        } else {
            docRef = await db
                .collection(collectionName)
                .add(data as DocumentData);
        }

        return docRef.id;
    } catch (error: unknown) {
        throw new RepositoryError(
            `Failed to create document in ${collectionName}: ${getErrorMessage(error)}`,
            "DOCUMENT_CREATE_ERROR"
        );
    }
};

/**
 * Retrieves all documents from a Firestore collection.
 * @param collectionName - Name of the Firestore collection
 * @returns QuerySnapshot containing all documents
 * @throws RepositoryError if fetching fails
 */
export const getDocuments = async (
    collectionName: string
): Promise<QuerySnapshot> => {
    try {
        return await db.collection(collectionName).get();
    } catch (error: unknown) {
        throw new RepositoryError(
            `Failed to fetch documents from ${collectionName}: ${getErrorMessage(error)}`,
            "DOCUMENTS_FETCH_ERROR"
        );
    }
};

/**
 * Retrieves a single document by ID from a Firestore collection.
 * @param collectionName - Name of the Firestore collection
 * @param id - Document ID
 * @returns DocumentSnapshot if found, or null
 * @throws RepositoryError if fetching fails
 */
export const getDocumentById = async (
    collectionName: string,
    id: string
): Promise<DocumentSnapshot | null> => {
    try {
        const doc: DocumentSnapshot = await db
            .collection(collectionName)
            .doc(id)
            .get();
        return doc?.exists ? doc : null;
    } catch (error: unknown) {
        throw new RepositoryError(
            `Failed to fetch document ${id} from ${collectionName}: ${getErrorMessage(error)}`,
            "DOCUMENT_FETCH_ERROR"
        );
    }
};

/**
 * Updates fields on an existing Firestore document.
 * @param collectionName - Name of the Firestore collection
 * @param id - Document ID
 * @param data - Fields to update
 * @returns Promise resolving when update completes
 * @throws RepositoryError if updating fails
 */
export const updateDocument = async <T>(
    collectionName: string,
    id: string,
    data: Partial<T>
): Promise<void> => {
    try {
        await db
            .collection(collectionName)
            .doc(id)
            .update(data as UpdateData<DocumentData>);
    } catch (error: unknown) {
        throw new RepositoryError(
            `Failed to update document ${id} in ${collectionName}: ${getErrorMessage(error)}`,
            "DOCUMENT_UPDATE_ERROR"
        );
    }
};

/**
 * Deletes a document by ID from a Firestore collection.
 * @param collectionName - Name of the Firestore collection
 * @param id - Document ID
 * @returns Promise resolving when delete completes
 * @throws RepositoryError if deleting fails
 */
export const deleteDocument = async (
    collectionName: string,
    id: string
): Promise<void> => {
    try {
        await db.collection(collectionName).doc(id).delete();
    } catch (error: unknown) {
        throw new RepositoryError(
            `Failed to delete document ${id} from ${collectionName}: ${getErrorMessage(error)}`,
            "DOCUMENT_DELETE_ERROR"
        );
    }
};
