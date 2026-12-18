process.env.ALLOWED_ORIGINS =
    process.env.ALLOWED_ORIGINS ||
    "http://localhost:3000,http://localhost:5173";

jest.mock("../config/firebaseConfig", (): object => ({
    db: {
        collection: jest.fn(),
        doc: jest.fn(),
    },
    auth: {
        verifyIdToken: jest.fn(),
        getUser: jest.fn(),
        setCustomUserClaims: jest.fn(),
    },
}));

afterEach((): void => {
    jest.clearAllMocks();
});

afterAll((): void => {
    jest.resetModules();
});
