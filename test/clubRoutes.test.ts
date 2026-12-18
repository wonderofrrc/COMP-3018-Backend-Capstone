import request, { Response } from "supertest";
import app from "../src/app";
import { auth } from "../config/firebaseConfig";
import * as clubService from "../src/api/v1/services/clubService";
import { Club } from "../src/api/v1/models/clubModel";

jest.mock("../src/api/v1/services/clubService");

const mockToken = (role: string): void => {
    (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
        uid: "test-user",
        role,
    });
};

const sampleClub: Club = {
    id: "club1",
    name: "Chess Club",
    description: "Weekly chess matches",
    category: "social",
    meetingLocation: "Room 201",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("Club API routes", (): void => {
    it("should return 401 without an authorization token", async (): Promise<void> => {
        // Arrange

        // Act
        const response: Response = await request(app).get("/api/v1/clubs");

        // Assert
        expect(response.status).toBe(401);
        expect(response.body.error.code).toBe("TOKEN_NOT_FOUND");
    });

    it("should return 403 when a student tries to delete a club", async (): Promise<void> => {
        // Arrange
        mockToken("student");

        // Act
        const response: Response = await request(app)
            .delete("/api/v1/clubs/club1")
            .set("Authorization", "Bearer student-token");

        // Assert
        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
    });

    it("should return all clubs on GET /api/v1/clubs", async (): Promise<void> => {
        // Arrange
        mockToken("student");
        (clubService.getAllClubs as jest.Mock).mockResolvedValue([sampleClub]);

        // Act
        const response: Response = await request(app)
            .get("/api/v1/clubs")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.data).toHaveLength(1);
    });

    it("should create a club on POST /api/v1/clubs", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (clubService.createClub as jest.Mock).mockResolvedValue(sampleClub);

        // Act
        const response: Response = await request(app)
            .post("/api/v1/clubs")
            .set("Authorization", "Bearer valid-token")
            .send({
                name: "Chess Club",
                description: "Weekly chess matches",
                category: "social",
            });

        // Assert
        expect(response.status).toBe(201);
        expect(response.body.data.id).toBe("club1");
    });

    it("should return 400 when club payload is invalid", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");

        // Act
        const response: Response = await request(app)
            .post("/api/v1/clubs")
            .set("Authorization", "Bearer valid-token")
            .send({ name: "Hi" });

        // Assert
        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return a single club on GET /api/v1/clubs/:id", async (): Promise<void> => {
        // Arrange
        mockToken("student");
        (clubService.getClubById as jest.Mock).mockResolvedValue(sampleClub);

        // Act
        const response: Response = await request(app)
            .get("/api/v1/clubs/club1")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe("club1");
    });

    it("should return 404 when club is not found", async (): Promise<void> => {
        // Arrange
        mockToken("student");
        (clubService.getClubById as jest.Mock).mockResolvedValue(null);

        // Act
        const response: Response = await request(app)
            .get("/api/v1/clubs/missing")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(404);
        expect(response.body.error.code).toBe("CLUB_NOT_FOUND");
    });

    it("should update a club on PUT /api/v1/clubs/:id", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (clubService.updateClub as jest.Mock).mockResolvedValue({
            ...sampleClub,
            name: "Updated Chess Club",
        });

        // Act
        const response: Response = await request(app)
            .put("/api/v1/clubs/club1")
            .set("Authorization", "Bearer valid-token")
            .send({ name: "Updated Chess Club" });

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.name).toBe("Updated Chess Club");
    });

    it("should return 404 when updating a missing club", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (clubService.updateClub as jest.Mock).mockResolvedValue(null);

        // Act
        const response: Response = await request(app)
            .put("/api/v1/clubs/missing")
            .set("Authorization", "Bearer valid-token")
            .send({ name: "Updated Chess Club" });

        // Assert
        expect(response.status).toBe(404);
    });

    it("should delete a club on DELETE /api/v1/clubs/:id", async (): Promise<void> => {
        // Arrange
        mockToken("admin");
        (clubService.deleteClub as jest.Mock).mockResolvedValue(true);

        // Act
        const response: Response = await request(app)
            .delete("/api/v1/clubs/club1")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Club deleted");
    });

    it("should return 400 for an invalid query filter on GET /api/v1/clubs", async (): Promise<void> => {
        // Arrange
        mockToken("student");

        // Act
        const response: Response = await request(app)
            .get("/api/v1/clubs?category=invalid")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });
});
