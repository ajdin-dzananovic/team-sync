export type Club = {
    id: string;
    name: string;
};

export type User = {
    id: string;
    name: string;
    role: 'coach' | 'player';
    avatar?: string;
    clubId?: string;
    groupIds: string[];
    groupNames: string[];
    isActive: boolean;
};

export type Group = {
    id: string;
    name: string;
    schedule: string; // e.g., "Mon, Wed 18:00"
    memberIds: string[];
    clubId?: string;
    isActive: boolean;
};

export type Activity = {
    id: string;
    type: 'training' | 'match' | 'event';
    title: string;
    date: string; // ISO Date "2023-10-27"
    time: string; // "18:00"
    location: string;
    groupId: string;
    groupName?: string;
    attendees: string[]; // userIds
    isActive: boolean;
};

export type Paycheck = {
    id: string;
    month: string;
    amount: number;
    status: 'paid' | 'pending';
    date: string;
};

export type MembershipFee = {
    id: string;
    userId: string;
    month: string; // "October 2023"
    amount: number;
    status: 'paid' | 'pending';
    datePaid?: string;
};
