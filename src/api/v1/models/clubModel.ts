export interface Club {
    id: string;
    name: string;
    description: string;
    category: string;
    meetingLocation?: string;
    createdAt: Date;
    updatedAt: Date;
}
