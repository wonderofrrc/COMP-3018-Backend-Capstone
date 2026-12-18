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
import { AppError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const COLLECTION: string = "memberships";
const CLUBS_COLLECTION: string = "clubs";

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

export interface MembershipQueryOptions {
    clubId?: string;
    status?: string;
}

/**
 * Retrieves all memberships from Firestore with optional filtering.
 * @param options - Optional filter parameters
 * @returns Array of Membership objects
 */
export const getAllMemberships = async (
    options?: MembershipQueryOptions
): Promise<Membership[]> => {
    const snapshot: QuerySnapshot = await getDocuments(COLLECTION);
    let memberships: Membership[] = snapshot.docs.map(
        (doc: QueryDocumentSnapshot): Membership =>
            mapMembership(doc.id, doc.data())
    );

    if (options?.clubId) {
        memberships = memberships.filter(
            (m: Membership): boolean => m.clubId === options.clubId
        );
    }

    if (options?.status) {
        memberships = memberships.filter(
            (m: Membership): boolean => m.status === options.status
        );
    }

    return memberships;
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
 * Creates a new membership request after checking that the club exists and no duplicate exists.
 * @param membershipData - New membership fields
 * @returns The created Membership object
 * @throws AppError if the club does not exist or the user already has a membership
 */
export const createMembership = async (
    membershipData: CreateMembershipInput
): Promise<Membership> => {
    const club: DocumentSnapshot | null = await getDocumentById(
        CLUBS_COLLECTION,
        membershipData.clubId
    );
    if (!club) {
        throw new AppError(
            "Club not found",
            "CLUB_NOT_FOUND",
            HTTP_STATUS.NOT_FOUND
        );
    }

    const existingMemberships: Membership[] = await getAllMemberships();
    const duplicate: Membership | undefined = existingMemberships.find(
        (m: Membership): boolean =>
            m.clubId === membershipData.clubId &&
            m.userId === membershipData.userId
    );
    if (duplicate) {
        throw new AppError(
            "User already has a membership for this club",
            "DUPLICATE_MEMBERSHIP",
            HTTP_STATUS.CONFLICT
        );
    }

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
