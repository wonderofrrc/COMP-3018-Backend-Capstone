import {
    DocumentData,
    DocumentSnapshot,
    QueryDocumentSnapshot,
    QuerySnapshot,
} from "firebase-admin/firestore";
import { Membership } from "../models/membershipModel";
import {
    createDocument,
    deleteDocument,
    getDocumentById,
    getDocuments,
    updateDocument,
} from "../repositories/firestoreRepository";

const COLLECTION: string = "memberships";

export interface CreateMembershipInput {
    clubId: string;
    userId: string;
    status: string;
}

export interface UpdateMembershipInput {
    status: string;
}

/**
 * Converts a Firestore document into a Membership object.
 * @param id - Document ID
 * @param data - Raw Firestore document fields
 * @returns Membership object
 */
const mapMembership = (id: string, data: DocumentData): Membership => {
    return {
        id,
        clubId: data.clubId as string,
        userId: data.userId as string,
        status: data.status as string,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(),
    };
};

/**
 * Retrieves all memberships from Firestore.
 * @returns Array of Membership objects
 */
export const getAllMemberships = async (): Promise<Membership[]> => {
    const snapshot: QuerySnapshot = await getDocuments(COLLECTION);
    return snapshot.docs.map(
        (doc: QueryDocumentSnapshot): Membership =>
            mapMembership(doc.id, doc.data())
    );
};

/**
 * Retrieves a single membership by ID.
 * @param id - Membership document ID
 * @returns Membership object or null if not found
 */
export const getMembershipById = async (
    id: string
): Promise<Membership | null> => {
    const doc: DocumentSnapshot | null = await getDocumentById(COLLECTION, id);
    if (!doc) {
        return null;
    }
    return mapMembership(doc.id, doc.data() as DocumentData);
};

/**
 * Creates a new membership request in Firestore.
 * @param membershipData - New membership fields
 * @returns The created Membership object
 */
export const createMembership = async (
    membershipData: CreateMembershipInput
): Promise<Membership> => {
    const now: Date = new Date();
    const newMembership: Omit<Membership, "id"> = {
        ...membershipData,
        createdAt: now,
        updatedAt: now,
    };

    const id: string = await createDocument<Membership>(
        COLLECTION,
        newMembership
    );
    return { id, ...newMembership };
};

/**
 * Updates an existing membership status by ID.
 * @param id - Membership document ID
 * @param membershipData - Updated status
 * @returns Updated Membership object or null if not found
 */
export const updateMembership = async (
    id: string,
    membershipData: UpdateMembershipInput
): Promise<Membership | null> => {
    const existing: DocumentSnapshot | null = await getDocumentById(
        COLLECTION,
        id
    );
    if (!existing) {
        return null;
    }

    const updateData: UpdateMembershipInput & { updatedAt: Date } = {
        ...membershipData,
        updatedAt: new Date(),
    };

    await updateDocument<Membership>(COLLECTION, id, updateData);
    return await getMembershipById(id);
};

/**
 * Deletes a membership by ID.
 * @param id - Membership document ID
 * @returns True if deleted, false if not found
 */
export const deleteMembership = async (id: string): Promise<boolean> => {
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
