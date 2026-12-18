import request, { Response } from "supertest";
import app from "../src/app";
import * as membershipService from "../src/api/v1/services/membershipService";
import { Membership } from "../src/api/v1/models/membershipModel";

jest.mock("../src/api/v1/services/membershipService");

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
        (membershipService.getAllMemberships as jest.Mock).mockResolvedValue([
            sampleMembership,
        ]);

        // Act
        const response: Response = await request(app).get(
            "/api/v1/memberships"
        );

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.data).toHaveLength(1);
    });

    it("should create a membership on POST /api/v1/memberships", async (): Promise<void> => {
        // Arrange
        (membershipService.createMembership as jest.Mock).mockResolvedValue(
            sampleMembership
        );

        // Act
        const response: Response = await request(app)
            .post("/api/v1/memberships")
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

        // Act
        const response: Response = await request(app)
            .post("/api/v1/memberships")
            .send({});

        // Assert
        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return a single membership on GET /api/v1/memberships/:id", async (): Promise<void> => {
        // Arrange
        (membershipService.getMembershipById as jest.Mock).mockResolvedValue(
            sampleMembership
        );

        // Act
        const response: Response = await request(app).get(
            "/api/v1/memberships/mem1"
        );

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe("mem1");
    });

    it("should return 404 when membership is not found", async (): Promise<void> => {
        // Arrange
        (membershipService.getMembershipById as jest.Mock).mockResolvedValue(
            null
        );

        // Act
        const response: Response = await request(app).get(
            "/api/v1/memberships/missing"
        );

        // Assert
        expect(response.status).toBe(404);
        expect(response.body.error.code).toBe("MEMBERSHIP_NOT_FOUND");
    });

    it("should update a membership on PUT /api/v1/memberships/:id", async (): Promise<void> => {
        // Arrange
        (membershipService.updateMembership as jest.Mock).mockResolvedValue({
            ...sampleMembership,
            status: "active",
        });

        // Act
        const response: Response = await request(app)
            .put("/api/v1/memberships/mem1")
            .send({ status: "active" });

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.status).toBe("active");
    });

    it("should delete a membership on DELETE /api/v1/memberships/:id", async (): Promise<void> => {
        // Arrange
        (membershipService.deleteMembership as jest.Mock).mockResolvedValue(
            true
        );

        // Act
        const response: Response = await request(app).delete(
            "/api/v1/memberships/mem1"
        );

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Membership deleted");
    });
});
