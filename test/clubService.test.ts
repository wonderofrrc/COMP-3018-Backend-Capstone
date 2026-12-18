import * as firestoreRepository from "../src/api/v1/repositories/firestoreRepository";
import * as clubService from "../src/api/v1/services/clubService";
import { Club } from "../src/api/v1/models/clubModel";

jest.mock("../src/api/v1/repositories/firestoreRepository");

describe("clubService", (): void => {
    it("should return all clubs", async (): Promise<void> => {
        // Arrange
        const mockSnapshot: { docs: Array<{ id: string; data: () => object }> } = {
            docs: [
                {
                    id: "club1",
                    data: (): object => ({
                        name: "Chess Club",
                        description: "Weekly chess games",
                        category: "social",
                        meetingLocation: "Room 201",
                    }),
                },
            ],
        };
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue(
            mockSnapshot
        );

        // Act
        const clubs: Club[] = await clubService.getAllClubs();

        // Assert
        expect(clubs).toHaveLength(1);
        expect(clubs[0].id).toBe("club1");
        expect(clubs[0].name).toBe("Chess Club");
    });

    it("should create a club", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.createDocument as jest.Mock).mockResolvedValue(
            "club2"
        );

        // Act
        const club: Club = await clubService.createClub({
            name: "Robotics Club",
            description: "Build robots together",
            category: "technology",
        });

        // Assert
        expect(club.id).toBe("club2");
        expect(club.name).toBe("Robotics Club");
    });

    it("should return null when updating a missing club", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act
        const updated: Club | null = await clubService.updateClub("missing", {
            name: "New Name",
        });

        // Assert
        expect(updated).toBeNull();
    });

    it("should delete an existing club", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "club1",
            exists: true,
        });
        (firestoreRepository.deleteDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        const deleted: boolean = await clubService.deleteClub("club1");

        // Assert
        expect(deleted).toBe(true);
    });

    it("should return a club by id when found", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "club1",
            data: (): object => ({
                name: "Chess Club",
                description: "Weekly chess games",
                category: "social",
            }),
        });

        // Act
        const club: Club | null = await clubService.getClubById("club1");

        // Assert
        expect(club?.id).toBe("club1");
    });

    it("should return false when deleting a missing club", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act
        const deleted: boolean = await clubService.deleteClub("missing");

        // Assert
        expect(deleted).toBe(false);
    });
});
