import request, { Response } from "supertest";
import app from "../src/app";
import { auth } from "../config/firebaseConfig";
import * as membershipService from "../src/api/v1/services/membershipService";
import { Membership } from "../src/api/v1/models/membershipModel";
import { ServiceError } from "../src/api/v1/errors/errors";

jest.mock("../src/api/v1/services/membershipService");

const mockToken = (role: string): void => {
    (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
        uid: "test-user",
        role,
    });
};

const sampleMembership: Membership = {
    id: "mem1",
    clubId: "club1",
    userId: "user1",
    status: "pending",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("Membership API routes", (): void => {
    it("should return all memberships on GET /api/v1/memberships", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (membershipService.getAllMemberships as jest.Mock).mockResolvedValue([
            sampleMembership,
        ]);

        // Act
        const response: Response = await request(app)
            .get("/api/v1/memberships")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.data).toHaveLength(1);
    });

    it("should create a membership on POST /api/v1/memberships", async (): Promise<void> => {
        // Arrange
        mockToken("student");
        (membershipService.createMembership as jest.Mock).mockResolvedValue(
            sampleMembership
        );

        // Act
        const response: Response = await request(app)
            .post("/api/v1/memberships")
            .set("Authorization", "Bearer valid-token")
            .send({
                clubId: "club1",
                userId: "user1",
            });

        // Assert
        expect(response.status).toBe(201);
        expect(response.body.data.id).toBe("mem1");
    });

    it("should return 400 when membership payload is invalid", async (): Promise<void> => {
        // Arrange
        mockToken("student");

        // Act
        const response: Response = await request(app)
            .post("/api/v1/memberships")
            .set("Authorization", "Bearer valid-token")
            .send({});

        // Assert
        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return a single membership on GET /api/v1/memberships/:id", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (membershipService.getMembershipById as jest.Mock).mockResolvedValue(
            sampleMembership
        );

        // Act
        const response: Response = await request(app)
            .get("/api/v1/memberships/mem1")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe("mem1");
    });

    it("should return 404 when membership is not found", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (membershipService.getMembershipById as jest.Mock).mockResolvedValue(
            null
        );

        // Act
        const response: Response = await request(app)
            .get("/api/v1/memberships/missing")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(404);
        expect(response.body.error.code).toBe("MEMBERSHIP_NOT_FOUND");
    });

    it("should update a membership on PUT /api/v1/memberships/:id", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (membershipService.updateMembership as jest.Mock).mockResolvedValue({
            ...sampleMembership,
            status: "active",
        });

        // Act
        const response: Response = await request(app)
            .put("/api/v1/memberships/mem1")
            .set("Authorization", "Bearer valid-token")
            .send({ status: "active" });

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.status).toBe("active");
    });

    it("should delete a membership on DELETE /api/v1/memberships/:id", async (): Promise<void> => {
        // Arrange
        mockToken("admin");
        (membershipService.deleteMembership as jest.Mock).mockResolvedValue(
            true
        );

        // Act
        const response: Response = await request(app)
            .delete("/api/v1/memberships/mem1")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Membership deleted");
    });

    it("should return 403 when a student lists all memberships", async (): Promise<void> => {
        // Arrange
        mockToken("student");

        // Act
        const response: Response = await request(app)
            .get("/api/v1/memberships")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
    });

    it("should return 409 when creating a duplicate membership", async (): Promise<void> => {
        // Arrange
        mockToken("student");
        (membershipService.createMembership as jest.Mock).mockRejectedValueOnce(
            new ServiceError("Membership already exists", "DUPLICATE_MEMBERSHIP", 409)
        );

        // Act
        const response: Response = await request(app)
            .post("/api/v1/memberships")
            .set("Authorization", "Bearer valid-token")
            .send({ clubId: "club1", userId: "user1" });

        // Assert
        expect(response.status).toBe(409);
        expect(response.body.error.code).toBe("DUPLICATE_MEMBERSHIP");
    });

    it("should return 404 when updating or deleting a missing membership", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (membershipService.updateMembership as jest.Mock).mockResolvedValueOnce(null);
        mockToken("admin");
        (membershipService.deleteMembership as jest.Mock).mockResolvedValueOnce(false);

        // Act
        const putRes: Response = await request(app)
            .put("/api/v1/memberships/missing")
            .set("Authorization", "Bearer valid-token")
            .send({ status: "active" });
        const deleteRes: Response = await request(app)
            .delete("/api/v1/memberships/missing")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(putRes.status).toBe(404);
        expect(deleteRes.status).toBe(404);
    });
});
