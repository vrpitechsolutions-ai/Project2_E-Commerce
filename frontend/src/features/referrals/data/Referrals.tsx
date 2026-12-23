
import type { Referral } from "../types/types";


export const REWARD_PER_REFERRAL = 500;
export const NEXT_TIER_TARGET = 25;

export const referrals: Referral[] = [

    {id : 1, name: "John Doe", uid: "UID123", date: "2023-01-01", status: "Credited", reward: 500},
    {id : 2, name: "Jane Smith", uid: "UID456", date: "2023-01-02", status: "Pending KYC", reward: 0},
    {id : 3, name: "Alice Johnson", uid: "UID789", date: "2023-01-03", status: "Credited", reward: 0},
    {id : 4, name: "Bob Brown", uid: "UID101", date: "2023-01-04", status: "Declined/Expired", reward: 0},
    {id : 5, name: "Charlie Davis", uid: "UID102", date: "2023-01-05", status: "Credited", reward: 500},
    {id : 6, name: "Diana Evans", uid: "UID103", date: "2023-01-06", status: "Pending KYC", reward: 0},
    {id : 7, name: "Ethan Foster", uid: "UID104", date: "2023-01-07", status: "In Review", reward: 0},
    {id : 8, name: "Fiona Green", uid: "UID105", date: "2023-01-08", status: "Declined/Expired", reward: 0},
    {id : 9, name: "George Harris", uid: "UID106", date: "2023-01-09", status: "Credited", reward: 500},
];
