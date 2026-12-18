import request, { Response } from "supertest";
import app from "../src/app";
import { auth } from "../config/firebaseConfig";
import * as eventService from "../src/api/v1/services/eventService";
import { ClubEvent } from "../src/api/v1/models/eventModel";

jest.mock("../src/api/v1/services/eventService");

const mockToken = (role: string): void => {
    (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
        uid: "test-user",
        role,
    });
};

const sampleEvent: ClubEvent = {
    id: "event1",
    clubId: "club1",
    title: "Chess Tournament",
    description: "Open campus chess tournament",
    date: new Date("2027-06-15T18:00:00.000Z"),
    location: "Student Hall",
    capacity: 50,
    status: "scheduled",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("Event API routes", (): void => {
    it("should return all events on GET /api/v1/events", async (): Promise<void> => {
        // Arrange
        mockToken("student");
        (eventService.getAllEvents as jest.Mock).mockResolvedValue([sampleEvent]);

        // Act
        const response: Response = await request(app)
            .get("/api/v1/events")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.status).toBe("success");
        expect(response.body.data).toHaveLength(1);
    });

    it("should create an event on POST /api/v1/events", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (eventService.createEvent as jest.Mock).mockResolvedValue(sampleEvent);

        // Act
        const response: Response = await request(app)
            .post("/api/v1/events")
            .set("Authorization", "Bearer valid-token")
            .send({
                clubId: "club1",
                title: "Chess Tournament",
                description: "Open campus chess tournament",
                date: "2027-06-15T18:00:00.000Z",
                location: "Student Hall",
                capacity: 50,
            });

        // Assert
        expect(response.status).toBe(201);
        expect(response.body.data.id).toBe("event1");
    });

    it("should return 400 when event payload is invalid", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");

        // Act
        const response: Response = await request(app)
            .post("/api/v1/events")
            .set("Authorization", "Bearer valid-token")
            .send({ title: "No" });

        // Assert
        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return a single event on GET /api/v1/events/:id", async (): Promise<void> => {
        // Arrange
        mockToken("student");
        (eventService.getEventById as jest.Mock).mockResolvedValue(sampleEvent);

        // Act
        const response: Response = await request(app)
            .get("/api/v1/events/event1")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe("event1");
    });

    it("should return 404 when event is not found", async (): Promise<void> => {
        // Arrange
        mockToken("student");
        (eventService.getEventById as jest.Mock).mockResolvedValue(null);

        // Act
        const response: Response = await request(app)
            .get("/api/v1/events/missing")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(404);
        expect(response.body.error.code).toBe("EVENT_NOT_FOUND");
    });

    it("should update an event on PUT /api/v1/events/:id", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (eventService.updateEvent as jest.Mock).mockResolvedValue({
            ...sampleEvent,
            title: "Updated Tournament",
        });

        // Act
        const response: Response = await request(app)
            .put("/api/v1/events/event1")
            .set("Authorization", "Bearer valid-token")
            .send({ title: "Updated Tournament" });

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.title).toBe("Updated Tournament");
    });

    it("should delete an event on DELETE /api/v1/events/:id", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (eventService.deleteEvent as jest.Mock).mockResolvedValue(true);

        // Act
        const response: Response = await request(app)
            .delete("/api/v1/events/event1")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.message).toBe("Event deleted");
    });

    it("should return 403 when a student attempts to create an event", async (): Promise<void> => {
        // Arrange
        mockToken("student");

        // Act
        const response: Response = await request(app)
            .post("/api/v1/events")
            .set("Authorization", "Bearer valid-token")
            .send({
                clubId: "club1",
                title: "Chess Tournament",
                description: "Open campus chess tournament",
                date: "2027-06-15T18:00:00.000Z",
                location: "Student Hall",
                capacity: 50,
            });

        // Assert
        expect(response.status).toBe(403);
        expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
    });

    it("should return 400 for an invalid query filter on GET /api/v1/events", async (): Promise<void> => {
        // Arrange
        mockToken("student");

        // Act
        const response: Response = await request(app)
            .get("/api/v1/events?status=invalid")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return 404 when updating or deleting a missing event", async (): Promise<void> => {
        // Arrange
        mockToken("organizer");
        (eventService.updateEvent as jest.Mock).mockResolvedValueOnce(null);
        mockToken("organizer");
        (eventService.deleteEvent as jest.Mock).mockResolvedValueOnce(false);

        // Act
        const putRes: Response = await request(app)
            .put("/api/v1/events/missing")
            .set("Authorization", "Bearer valid-token")
            .send({ title: "Updated Title" });
        const deleteRes: Response = await request(app)
            .delete("/api/v1/events/missing")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(putRes.status).toBe(404);
        expect(deleteRes.status).toBe(404);
    });
});
