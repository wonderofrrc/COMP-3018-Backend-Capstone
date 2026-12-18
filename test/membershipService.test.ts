import * as firestoreRepository from "../src/api/v1/repositories/firestoreRepository";
import * as membershipService from "../src/api/v1/services/membershipService";
import { Membership } from "../src/api/v1/models/membershipModel";

jest.mock("../src/api/v1/repositories/firestoreRepository");

describe("membershipService", (): void => {
    it("should return all memberships", async (): Promise<void> => {
        // Arrange
        const mockSnapshot: { docs: Array<{ id: string; data: () => object }> } = {
            docs: [
                {
                    id: "mem1",
                    data: (): object => ({
                        clubId: "club1",
                        userId: "user1",
                        status: "pending",
                    }),
                },
            ],
        };
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue(
            mockSnapshot
        );

        // Act
        const memberships: Membership[] =
            await membershipService.getAllMemberships();

        // Assert
        expect(memberships).toHaveLength(1);
        expect(memberships[0].id).toBe("mem1");
        expect(memberships[0].status).toBe("pending");
    });

    it("should create a membership when club exists and no duplicate exists", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "club1",
            exists: true,
        });
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue({
            docs: [],
        });
        (firestoreRepository.createDocument as jest.Mock).mockResolvedValue(
            "mem2"
        );

        // Act
        const membership: Membership = await membershipService.createMembership({
            clubId: "club1",
            userId: "user2",
            status: "pending",
        });

        // Assert
        expect(membership.id).toBe("mem2");
        expect(membership.clubId).toBe("club1");
    });

    it("should throw 409 when user already has a membership for the club", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "club1",
            exists: true,
        });
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue({
            docs: [
                {
                    id: "mem1",
                    data: (): object => ({
                        clubId: "club1",
                        userId: "user2",
                        status: "pending",
                    }),
                },
            ],
        });

        // Act & Assert
        await expect(
            membershipService.createMembership({
                clubId: "club1",
                userId: "user2",
                status: "pending",
            })
        ).rejects.toThrow("User already has a membership for this club");
    });

    it("should throw 404 when creating a membership for a missing club", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act & Assert
        await expect(
            membershipService.createMembership({
                clubId: "missing",
                userId: "user2",
                status: "pending",
            })
        ).rejects.toThrow("Club not found");
    });

    it("should return null when updating a missing membership", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue(
            null
        );

        // Act
        const updated: Membership | null =
            await membershipService.updateMembership("missing", {
                status: "active",
            });

        // Assert
        expect(updated).toBeNull();
    });

    it("should delete an existing membership", async (): Promise<void> => {
        // Arrange
        (firestoreRepository.getDocumentById as jest.Mock).mockResolvedValue({
            id: "mem1",
            exists: true,
        });
        (firestoreRepository.deleteDocument as jest.Mock).mockResolvedValue(
            undefined
        );

        // Act
        const deleted: boolean =
            await membershipService.deleteMembership("mem1");

        // Assert
        expect(deleted).toBe(true);
    });

    it("should filter memberships by clubId and status", async (): Promise<void> => {
        // Arrange
        const mockSnapshot: { docs: Array<{ id: string; data: () => object }> } = {
            docs: [
                {
                    id: "m1",
                    data: (): object => ({
                        clubId: "club1",
                        userId: "u1",
                        status: "active",
                    }),
                },
                {
                    id: "m2",
                    data: (): object => ({
                        clubId: "club1",
                        userId: "u2",
                        status: "pending",
                    }),
                },
            ],
        };
        (firestoreRepository.getDocuments as jest.Mock).mockResolvedValue(
            mockSnapshot
        );

        // Act
        const memberships: Membership[] =
            await membershipService.getAllMemberships({
                clubId: "club1",
                status: "active",
            });

        // Assert
        expect(memberships).toHaveLength(1);
        expect(memberships[0].id).toBe("m1");
    });
});
