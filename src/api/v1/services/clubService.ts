import {
    DocumentData,
    DocumentSnapshot,
    QueryDocumentSnapshot,
    QuerySnapshot,
} from "firebase-admin/firestore";
import { Club } from "../models/clubModel";
import {
    createDocument,
    deleteDocument,
    getDocumentById,
    getDocuments,
    updateDocument,
} from "../repositories/firestoreRepository";

const COLLECTION: string = "clubs";

export interface CreateClubInput {
    name: string;
    description: string;
    category: string;
    meetingLocation?: string;
}

export interface UpdateClubInput {
    name?: string;
    description?: string;
    category?: string;
    meetingLocation?: string;
}

/**
 * Converts a Firestore document into a Club object.
 * @param id - Document ID
 * @param data - Raw Firestore document fields
 * @returns Club object
 */
const mapClub = (id: string, data: DocumentData): Club => {
    return {
        id,
        name: data.name as string,
        description: data.description as string,
        category: data.category as string,
        meetingLocation: data.meetingLocation as string | undefined,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(),
    };
};

export interface ClubQueryOptions {
    category?: string;
    sortBy?: "name" | "category";
    order?: "asc" | "desc";
}

/**
 * Retrieves all clubs from Firestore with optional filtering and sorting.
 * @param options - Optional filter and sort parameters
 * @returns Array of Club objects
 */
export const getAllClubs = async (
    options?: ClubQueryOptions
): Promise<Club[]> => {
    const snapshot: QuerySnapshot = await getDocuments(COLLECTION);
    let clubs: Club[] = snapshot.docs.map(
        (doc: QueryDocumentSnapshot): Club => mapClub(doc.id, doc.data())
    );

    if (options?.category) {
        clubs = clubs.filter(
            (club: Club): boolean => club.category === options.category
        );
    }

    if (options?.sortBy) {
        const direction: number = options.order === "desc" ? -1 : 1;
        const field: "name" | "category" = options.sortBy;
        clubs.sort((a: Club, b: Club): number =>
            a[field].localeCompare(b[field]) * direction
        );
    }

    return clubs;
};

/**
 * Retrieves a single club by ID.
 * @param id - Club document ID
 * @returns Club object or null if not found
 */
export const getClubById = async (id: string): Promise<Club | null> => {
    const doc: DocumentSnapshot | null = await getDocumentById(COLLECTION, id);
    if (!doc) {
        return null;
    }
    return mapClub(doc.id, doc.data() as DocumentData);
};

/**
 * Creates a new club in Firestore.
 * @param clubData - New club fields
 * @returns The created Club object
 */
export const createClub = async (clubData: CreateClubInput): Promise<Club> => {
    const now: Date = new Date();
    const newClub: Omit<Club, "id"> = {
        ...clubData,
        createdAt: now,
        updatedAt: now,
    };

    const id: string = await createDocument<Club>(COLLECTION, newClub);
    return { id, ...newClub };
};

/**
 * Updates an existing club by ID.
 * @param id - Club document ID
 * @param clubData - Fields to update
 * @returns Updated Club object or null if not found
 */
export const updateClub = async (
    id: string,
    clubData: UpdateClubInput
): Promise<Club | null> => {
    const existing: DocumentSnapshot | null = await getDocumentById(
        COLLECTION,
        id
    );
    if (!existing) {
        return null;
    }

    const updateData: UpdateClubInput & { updatedAt: Date } = {
        ...clubData,
        updatedAt: new Date(),
    };

    await updateDocument<Club>(COLLECTION, id, updateData);
    return await getClubById(id);
};

/**
 * Deletes a club by ID.
 * @param id - Club document ID
 * @returns True if deleted, false if not found
 */
export const deleteClub = async (id: string): Promise<boolean> => {
    const existing: DocumentSnapshot | null = await getDocumentById(
        COLLECTION,
        id
    );
    if (!existing) {
        return false;
    }

    await deleteDocument(COLLECTION, id);
    return true;
};
