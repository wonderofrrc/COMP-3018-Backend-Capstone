import * as firestoreRepository from "../src/api/v1/repositories/firestoreRepository";
import * as eventService from "../src/api/v1/services/eventService";
import { ClubEvent } from "../src/api/v1/models/eventModel";

jest.mock("../src/api/v1/repositories/firestoreRepository");

describe("eventService", (): void => {
    it("should return all events", async (): Promise<void> => {
        // Arrange
        const mockSnapshot: { docs: Array<{ id: string; data: () => object }> } = {
            docs: [
                {
                    id: "event1",
                    data: (): object => ({
                        clubId: "club1",
                        title: "Chess Tournament",
                        description: "Open campus chess tournament",
                        date: new Date("2027-06-15T18:00:00.000Z"),
                        location: "Student Hall",
                        capacity: 50,
                        status: "scheduled",
                    }),
                },
            ],
        };
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue(
            mockSnapshot
        );

        // Act
        const events: ClubEvent[] = await eventService.getAllEvents();

        // Assert
        expect(events).toHaveLength(1);
        expect(events[0].id).toBe("event1");
        expect(events[0].title).toBe("Chess Tournament");
    });

    it("should create an event when the club exists", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "club1",
            exists: true,
        });
        (firestoreRepository.createDocument as jest.Mock).mockResolvedValue(
            "event2"
        );

        // Act
        const event: ClubEvent = await eventService.createEvent({
            clubId: "club1",
            title: "Coding Workshop",
            description: "Intro to TypeScript",
            date: new Date("2027-07-01T14:00:00.000Z"),
            location: "Lab 105",
            capacity: 30,
            status: "scheduled",
        });

        // Assert
        expect(event.id).toBe("event2");
        expect(event.title).toBe("Coding Workshop");
    });

    it("should throw 404 when creating an event for a missing club", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act & Assert
        await expect(
            eventService.createEvent({
                clubId: "missing",
                title: "Coding Workshop",
                description: "Intro to TypeScript",
                date: new Date("2027-07-01T14:00:00.000Z"),
                location: "Lab 105",
                capacity: 30,
                status: "scheduled",
            })
        ).rejects.toThrow("Club not found");
    });

    it("should return null when updating a missing event", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act
        const updated: ClubEvent | null = await eventService.updateEvent(
            "missing",
            { title: "Updated Title" }
        );

        // Assert
        expect(updated).toBeNull();
    });

    it("should delete an existing event", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "event1",
            exists: true,
        });
        (firestoreRepository.deleteDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        const deleted: boolean = await eventService.deleteEvent("event1");

        // Assert
        expect(deleted).toBe(true);
    });

    it("should return an event by id when found", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "event1",
            data: (): object => ({
                clubId: "club1",
                title: "Chess Tournament",
                description: "Open campus chess tournament",
                date: new Date("2027-06-15T18:00:00.000Z"),
                location: "Student Hall",
                capacity: 50,
                status: "scheduled",
            }),
        });

        // Act
        const event: ClubEvent | null = await eventService.getEventById(
            "event1"
        );

        // Assert
        expect(event?.id).toBe("event1");
    });

    it("should return false when deleting a missing event", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act
        const deleted: boolean = await eventService.deleteEvent("missing");

        // Assert
        expect(deleted).toBe(false);
    });

    it("should filter events by clubId and status and sort by capacity", async (): Promise<void> => {
        // Arrange
        const mockSnapshot: { docs: Array<{ id: string; data: () => object }> } = {
            docs: [
                {
                    id: "e1",
                    data: (): object => ({
                        clubId: "club1",
                        title: "Small Talk",
                        description: "Talk",
                        date: new Date("2027-06-01T10:00:00.000Z"),
                        location: "Room 1",
                        capacity: 20,
                        status: "scheduled",
                    }),
                },
                {
                    id: "e2",
                    data: (): object => ({
                        clubId: "club1",
                        title: "Big Expo",
                        description: "Expo",
                        date: new Date("2027-07-01T10:00:00.000Z"),
                        location: "Hall",
                        capacity: 100,
                        status: "scheduled",
                    }),
                },
                {
                    id: "e3",
                    data: (): object => ({
                        clubId: "club2",
                        title: "Other Event",
                        description: "Other",
                        date: new Date("2027-08-01T10:00:00.000Z"),
                        location: "Room 2",
                        capacity: 50,
                        status: "cancelled",
                    }),
                },
            ],
        };
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue(
            mockSnapshot
        );

        // Act
        const events: ClubEvent[] = await eventService.getAllEvents({
            clubId: "club1",
            status: "scheduled",
            sortBy: "capacity",
            order: "desc",
        });

        // Assert
        expect(events).toHaveLength(2);
        expect(events[0].id).toBe("e2");
        expect(events[1].id).toBe("e1");
    });
});
