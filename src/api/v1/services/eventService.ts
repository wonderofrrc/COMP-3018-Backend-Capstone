import {
    DocumentData,
    DocumentSnapshot,
    QueryDocumentSnapshot,
    QuerySnapshot,
} from "firebase-admin/firestore";
import { ClubEvent } from "../models/eventModel";
import {
    createDocument,
    deleteDocument,
    getDocumentById,
    getDocuments,
    updateDocument,
} from "../repositories/firestoreRepository";
import { AppError } from "../errors/errors";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const COLLECTION: string = "events";
const CLUBS_COLLECTION: string = "clubs";

export interface CreateEventInput {
    clubId: string;
    title: string;
    description: string;
    date: Date;
    location: string;
    capacity: number;
    status: string;
}

export interface UpdateEventInput {
    clubId?: string;
    title?: string;
    description?: string;
    date?: Date;
    location?: string;
    capacity?: number;
    status?: string;
}

/**
 * Converts a Firestore document into a ClubEvent object.
 * @param id - Document ID
 * @param data - Raw Firestore document fields
 * @returns ClubEvent object
 */
const mapEvent = (id: string, data: DocumentData): ClubEvent => {
    return {
        id,
        clubId: data.clubId as string,
        title: data.title as string,
        description: data.description as string,
        date: data.date?.toDate ? data.date.toDate() : (data.date as Date),
        location: data.location as string,
        capacity: data.capacity as number,
        status: data.status as string,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(),
    };
};

export interface EventQueryOptions {
    clubId?: string;
    status?: string;
    sortBy?: "title" | "date" | "capacity";
    order?: "asc" | "desc";
}

/**
 * Retrieves all events from Firestore with optional filtering and sorting.
 * @param options - Optional filter and sort parameters
 * @returns Array of ClubEvent objects
 */
export const getAllEvents = async (
    options?: EventQueryOptions
): Promise<ClubEvent[]> => {
    const snapshot: QuerySnapshot = await getDocuments(COLLECTION);
    let events: ClubEvent[] = snapshot.docs.map(
        (doc: QueryDocumentSnapshot): ClubEvent => mapEvent(doc.id, doc.data())
    );

    if (options?.clubId) {
        events = events.filter(
            (event: ClubEvent): boolean => event.clubId === options.clubId
        );
    }

    if (options?.status) {
        events = events.filter(
            (event: ClubEvent): boolean => event.status === options.status
        );
    }

    if (options?.sortBy) {
        const direction: number = options.order === "desc" ? -1 : 1;
        const field: "title" | "date" | "capacity" = options.sortBy;
        events.sort((a: ClubEvent, b: ClubEvent): number => {
            if (field === "title") {
                return a.title.localeCompare(b.title) * direction;
            }
            if (field === "capacity") {
                return (a.capacity - b.capacity) * direction;
            }
            return (
                (new Date(a.date).getTime() - new Date(b.date).getTime()) *
                direction
            );
        });
    }

    return events;
};

/**
 * Retrieves a single event by ID.
 * @param id - Event document ID
 * @returns ClubEvent object or null if not found
 */
export const getEventById = async (id: string): Promise<ClubEvent | null> => {
    const doc: DocumentSnapshot | null = await getDocumentById(COLLECTION, id);
    if (!doc) {
        return null;
    }
    return mapEvent(doc.id, doc.data() as DocumentData);
};

/**
 * Creates a new event in Firestore after checking that the club exists.
 * @param eventData - New event fields
 * @returns The created ClubEvent object
 * @throws AppError if the referenced club does not exist
 */
export const createEvent = async (
    eventData: CreateEventInput
): Promise<ClubEvent> => {
    const club: DocumentSnapshot | null = await getDocumentById(
        CLUBS_COLLECTION,
        eventData.clubId
    );
    if (!club) {
        throw new AppError(
            "Club not found",
            "CLUB_NOT_FOUND",
            HTTP_STATUS.NOT_FOUND
        );
    }

    const now: Date = new Date();
    const newEvent: Omit<ClubEvent, "id"> = {
        ...eventData,
        createdAt: now,
        updatedAt: now,
    };

    const id: string = await createDocument<ClubEvent>(COLLECTION, newEvent);
    return { id, ...newEvent };
};

/**
 * Updates an existing event by ID.
 * @param id - Event document ID
 * @param eventData - Fields to update
 * @returns Updated ClubEvent object or null if not found
 */
export const updateEvent = async (
    id: string,
    eventData: UpdateEventInput
): Promise<ClubEvent | null> => {
    const existing: DocumentSnapshot | null = await getDocumentById(
        COLLECTION,
        id
    );
    if (!existing) {
        return null;
    }

    const updateData: UpdateEventInput & { updatedAt: Date } = {
        ...eventData,
        updatedAt: new Date(),
    };

    await updateDocument<ClubEvent>(COLLECTION, id, updateData);
    return await getEventById(id);
};

/**
 * Deletes an event by ID.
 * @param id - Event document ID
 * @returns True if deleted, false if not found
 */
export const deleteEvent = async (id: string): Promise<boolean> => {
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
