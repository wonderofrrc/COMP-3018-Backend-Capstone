import { db } from "../config/firebaseConfig";
import {
    createDocument,
    getDocuments,
    getDocumentById,
    updateDocument,
    deleteDocument,
} from "../src/api/v1/repositories/firestoreRepository";

describe("firestoreRepository", (): void => {
    it("should create a document and return its id", async (): Promise<void> => {
        // Arrange
        const addMock: jest.Mock = jest.fn().mockResolvedValue({ id: "doc1" });
        (db.collection as jest.Mock).mockReturnValue({ add: addMock });

        // Act
        const id: string = await createDocument("clubs", { name: "Chess" });

        // Assert
        expect(id).toBe("doc1");
        expect(addMock).toHaveBeenCalledWith({ name: "Chess" });
    });

    it("should fetch all documents in a collection", async (): Promise<void> => {
        // Arrange
        const mockSnapshot: { docs: unknown[] } = { docs: [] };
        const getMock: jest.Mock = jest.fn().mockResolvedValue(mockSnapshot);
        (db.collection as jest.Mock).mockReturnValue({ get: getMock });

        // Act
        const result: unknown = await getDocuments("clubs");

        // Assert
        expect(result).toBe(mockSnapshot);
    });

    it("should return null when document does not exist", async (): Promise<void> => {
        // Arrange
        const getMock: jest.Mock = jest.fn().mockResolvedValue({ exists: false });
        const docMock: jest.Mock = jest.fn().mockReturnValue({ get: getMock });
        (db.collection as jest.Mock).mockReturnValue({ doc: docMock });

        // Act
        const result: unknown = await getDocumentById("clubs", "missing");

        // Assert
        expect(result).toBeNull();
    });

    it("should update a document by id", async (): Promise<void> => {
        // Arrange
        const updateMock: jest.Mock = jest.fn().mockResolvedValue(undefined);
        const docMock: jest.Mock = jest.fn().mockReturnValue({ update: updateMock });
        (db.collection as jest.Mock).mockReturnValue({ doc: docMock });

        // Act
        await updateDocument("clubs", "doc1", { name: "Updated" });

        // Assert
        expect(updateMock).toHaveBeenCalledWith({ name: "Updated" });
    });

    it("should delete a document by id", async (): Promise<void> => {
        // Arrange
        const deleteMock: jest.Mock = jest.fn().mockResolvedValue(undefined);
        const docMock: jest.Mock = jest.fn().mockReturnValue({ delete: deleteMock });
        (db.collection as jest.Mock).mockReturnValue({ doc: docMock });

        // Act
        await deleteDocument("clubs", "doc1");

        // Assert
        expect(deleteMock).toHaveBeenCalled();
    });
});
