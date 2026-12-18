export interface ClubEvent {
    id: string;
    clubId: string;
    title: string;
    description: string;
    date: Date;
    location: string;
    capacity: number;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}
